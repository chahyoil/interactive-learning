"use strict";
/* 1장 열 다루기: KEEP["heat"]를 늘리고, 끓이기·튀기기·찌기·오븐·저온조리 레슨을 더해요.
   새 부품 3개: cook1Fire(가스 화구와 불꽃), cook1Pot(냄비: 물·기름·거품·뚜껑), cook1Steam(대나무 찜통) */
{
  const hn=["#4a505c","#343a46","#262b34"], wt=["#ffffff","#eef2f7","#d3dbe6"], q=v=>v.toFixed(1), gold=i=>i*2.399963;
  ART.cook1Fire=(w,d,h,o)=>{ const f=o.fire||0, cx=w/2, cy=d/2, R=Math.min(w,d)*.28;
    let s=cube(0,0,0,w,d,h,["#5a606c","#3d424d","#2a2e37"])+onT(w*.05,d*.05,w*.9,d*.9,h,"#33373f")+disc(cx,cy,h,R+9,"#23262d",NOL)+disc(cx,cy,h,R+3,"#15171c",NOL);
    for(let i=0;i<12;i++){ const a=i/12*2*Math.PI; s+=disc(cx+Math.cos(a)*R,cy+Math.sin(a)*R,h,1.8,"#59606c",NOL); }
    if(f>0){ const fh=7+22*f, k=.7+.3*f; seq(12,i=>{ const a=i/12*2*Math.PI; return [cx+Math.cos(a)*R,cy+Math.sin(a)*R]; }).sort((a,b)=>a[0]+a[1]-b[0]-b[1]).forEach(([x,y])=>{ const [A,B]=P(x,y,h);
      s+=`<path class="n" d="M${q(A-3.5*k)} ${q(B)}Q${q(A-4.5*k)} ${q(B-fh*.55)} ${q(A)} ${q(B-fh)}Q${q(A+4.5*k)} ${q(B-fh*.55)} ${q(A+3.5*k)} ${q(B)}Z" style="fill:var(--sun)"/><path class="n" d="M${q(A-1.8)} ${q(B)}Q${q(A-2.2)} ${q(B-fh*.3)} ${q(A)} ${q(B-fh*.55)}Q${q(A+2.2)} ${q(B-fh*.3)} ${q(A+1.8)} ${q(B)}Z" style="fill:#7cc4ff"/>`; }); }
    return s+onF(w*.42,h*.3,w*.16,h*.4,d,f>0?"#ff9a5c":"#7d8594"); };
  SIZE.cook1Fire=[140,140,26];
  // 냄비: lv 물높이(0~1), lc 액체 색, bub 기포 수, bs 기포 크기, foam 거품 높이(px), dots 떠 있는 알갱이, steam 김, smoke 연기, lid 뚜껑, wt 추
  ART.cook1Pot=(()=>{ let n=0; return (w,d,h,o)=>{ const cx=w/2, cy=d/2, r=Math.min(w,d)/2-9, ri=r-3.5;
    let s=cube(cx-r-9,cy-4.5,h*.6,10,9,5,hn)+cyl(cx,cy,0,r,h,MAT.steel)+cube(cx+r-1,cy-4.5,h*.6,10,9,5,hn);
    const wisp=(k,col)=>{ let t=""; for(let i=0;i<k;i++) t+=disc(cx+(i%2?7:-7),cy,h+(o.lid?16:8)+i*13,Math.max(3,8-i),col,NOL); return t; };
    if(o.lid){ s+=cyl(cx,cy,h,r+1.5,5,MAT.steel)+cyl(cx,cy,h+5,4,6,hn); if(o.wt) s+=cyl(cx,cy,h+11,6,7,MAT.sun); return s+wisp(o.steam||0,"rgba(255,255,255,.65)"); }
    const lv=o.lv??.6, ly=Math.max(3,h*lv-1), lc=o.lc||"#a9d6f5", [A,B]=P(cx,cy,h), id="c1p"+(++n);
    s+=disc(cx,cy,h,ri,"#59606c",NOL)+`<clipPath id="${id}"><ellipse cx="${q(A)}" cy="${q(B)}" rx="${q(ri*RX)}" ry="${q(ri*RY)}"/></clipPath><g clip-path="url(#${id})">`+disc(cx,cy,ly,ri+2,lc)+disc(cx,cy,ly,ri*.6,"rgba(255,255,255,.18)",NOL);
    for(let i=0;i<(o.dots||0);i++) s+=disc(cx+Math.cos(gold(i))*ri*.7*Math.sqrt((i+.5)/o.dots),cy+Math.sin(gold(i))*ri*.7*Math.sqrt((i+.5)/o.dots),ly,2.3,"#c97a2c",NOL);
    const fo=o.foam||0, top=Math.min(h,ly+fo); if(fo>0) s+=disc(cx,cy,top,ri,wt[0]);
    for(let i=0;i<(o.bub||0);i++){ const rr=(ri-7)*Math.sqrt((i+.5)/o.bub); s+=disc(cx+Math.cos(gold(i))*rr,cy+Math.sin(gold(i))*rr,top,o.bs||3,"rgba(255,255,255,.85)"); }
    s+="</g>";
    if(ly+fo>h){ s+=cyl(cx,cy,h,ri-1,Math.min(14,ly+fo-h),wt); for(const k of [-1,0,1]){ const x=cx+k*r*.45; s+=onF(x-2.5,h*.4,5,h*.6,cy+Math.sqrt(r*r-(k*r*.45)**2),"#fff",NOL); } }
    return s+wisp(o.steam||0,"rgba(255,255,255,.65)")+wisp(o.smoke||0,"rgba(80,84,96,.5)"); }; })();
  SIZE.cook1Pot=[130,130,70];
  // 대나무 찜통: n단, lid 뚜껑, steam 김
  ART.cook1Steam=(w,d,h,o)=>{ const cx=w/2, cy=d/2, r=Math.min(w,d)/2-3, n=o.n||1, th=o.th||34, m=MAT.card; let s="";
    for(let i=0;i<n;i++){ s+=cyl(cx,cy,i*th,r,th-1,m); for(const f of [.3,.72]){ const [A,B]=P(cx,cy,i*th+th*f); s+=`<path class="i" d="M${q(A-r*RX)} ${q(B)}A${q(r*RX)} ${q(r*RY)} 0 0 0 ${q(A+r*RX)} ${q(B)}" style="fill:none;stroke:#8a6a3a;stroke-width:1.6"/>`; } }
    const z=n*th; if(o.lid){ s+=cyl(cx,cy,z,r+2,8,m)+cyl(cx,cy,z+8,r*.16,6,m)+disc(cx+r*.5,cy,z+8,3.5,"#2c2218",NOL); }
    for(let i=0;i<(o.steam||0);i++) s+=disc(cx+(i%2?9:-9),cy,z+(o.lid?20:6)+i*13,Math.max(3,9-i),"rgba(255,255,255,.65)",NOL);
    return s; };
  SIZE.cook1Steam=[120,120,48];
}

const [BOIL,FRY,STEAM,OVEN,SOUS]=(()=>{
const mins=s=>{ if(!isFinite(s)) return "끝없이"; s=Math.round(s); if(s<60) return s+"초"; const m=Math.floor(s/60), r=s%60; if(m<60) return m+"분"+(r&&m<10?" "+r+"초":""); return Math.floor(m/60)+"시간"+(m%60?" "+m%60+"분":""); };
const r1=v=>String(Math.round(v*10)/10);
const ZP=38;
const stove=(id,cx,cy,f,s=140)=>part("cook1Fire",id,cx,cy,{w:s,d:s,fire:f});
const pot=(id,cx,cy,D,o={})=>{ const s=Math.round(D*6.2); return part("cook1Pot",id,cx,cy,{w:s,d:s,h:Math.round(s*.55),z:ZP,...o}); };
const bar=(id,x,y,h,m,o={})=>part("bar",id,x,y,{w:44,d:44,h:Math.max(4,h),m,grow:1,...o});
const steamer=(id,cx,cy,z,n,o={})=>part("cook1Steam",id,cx,cy,{w:112,d:112,h:n*34+16,z,n,...o});
const boilAt=p=>1730.63/(8.07131-Math.log10(p/.133322))-233.426;
// 판 모양 음식의 온도 (1차원 열전도). 겉에서 가운데까지 11칸. h는 겉에서 열이 건너오는 정도(W/㎡K), 어림값이에요.
const slab=memo((h,Lmm,T0,Tenv,tmax)=>{ const half=Lmm/2000, N=11, dx=half/(N-1), a=1.3e-7, bi=h*dx/.5, dtm=.2*dx*dx/a/(1+bi), n=Math.ceil(60/Math.min(5,dtm)), r=a*(60/n)/(dx*dx); let T=Array(N).fill(T0); const out=[T.slice()];
  for(let m=0;m<tmax;m++){ for(let s=0;s<n;s++){ const U=T.slice(); U[0]=T[0]+2*r*((T[1]-T[0])+bi*(Tenv-T[0])); for(let i=1;i<N-1;i++) U[i]=T[i]+r*(T[i+1]-2*T[i]+T[i-1]); U[N-1]=T[N-1]+2*r*(T[N-2]-T[N-1]); T=U; } out.push(T.slice()); } return out; });
const at=(p,fr)=>{ const j=fr*10, a=Math.min(9,Math.floor(j)); return p[a]+(p[a+1]-p[a])*(j-a); };
const cut=(p,i,n=9)=>{ const u=(i+.5)/n; return at(p,1-Math.abs(2*u-1)); };
const reach=(sl,f)=>{ const i=sl.findIndex(p=>f(p[10])); return i<0?Infinity:i*60; };

/* ═════════ 물이 끓는 순간 ═════════ */
const BOIL=(()=>{
  const eff=D=>Math.max(.3,.55-.012*Math.abs(D-20)), pw=(f,D)=>3000*f/100*eff(D), P1=1000;
  const Q1=S=>S.m*4.2*(100-S.T0);
  const STG=["잔잔","작은 기포","지글지글","큰 방울","팔팔 끓음"];
  const STX=["물이 아직 조용해요. 기포가 없어요.","바닥에서 작은 기포가 올라와요. 물에 녹아 있던 공기가 빠져나오는 거예요.","바닥에서 생긴 수증기 방울이 올라가다 위쪽 찬물을 만나 쪼그라들어요. 지글거리는 소리가 나요.","큰 방울이 수면까지 올라오기 시작해요. 곧 끓어요.","물 전체가 구르듯 끓어요. 방울이 수면에서 터지며 수증기가 나가요."];
  const stg=T=>T<40?0:T<70?1:T<95?2:T<100?3:4;
  const sim3=S=>{ const t=S.tm*60; return {T:Math.min(100,20+P1*t/4200),gone:Math.max(0,(t-336)*P1/2260)}; };
  const dTb=S=>(S.sk?S.sg/342.3:S.sg/58.44*2)*.512;
  const FT=[["맹물",.5],["국수 삶은 물",2.5],["콩이나 우유",4]];
  const foam=S=>{ const D=18, A=Math.PI*81, level=1500/A, H=D*.55, j=pw(S.fw,D)/2260*1670/A, f=j*FT[S.ft][1]; return {f,free:H-level,lv:level/H,over:f>H-level}; };
  const cook=kp=>60*2**((100-boilAt(kp))/10);
  return {id:"boil",title:"물이 끓는 순간",sub:"물을 데우고, 끓이고, 넘치지 않게 지켜봐요.",legend:SIM,key:"끓는점 비열 증발열 거품 소금 설탕 압력솥 끓어 넘침",
    init:()=>({step:0,m:1,T0:20,bt:60,tm:6,pw:60,D:20,sk:0,sg:60,kp:101,fw:70,ft:1}),enter:()=>{},acts:{},
    goals:[["물을 데우는 데 드는 열 계산",0],["끓는 모습이 달라지는 온도",1],["끓는 동안 온도가 그대로인 까닭",2],["센 불과 냄비 크기의 영향",3],["소금과 설탕이 끓는점에 하는 일",4],["압력으로 끓는점 바꾸기",5],["끓어 넘치지 않게 하기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["필요한 열",num(Q1(S))+"kJ",1],["1kW 불로",mins(Q1(S)),1]];
      if(s===1) return [["물 온도",S.bt+"도",1],["모습",STG[stg(S.bt)],1]];
      if(s===2){ const a=sim3(S); return [["물 온도",Math.round(a.T)+"도",1],["남은 물",num(1000-a.gone)+"g",1]]; }
      if(s===3){ const p=pw(S.pw,S.D); return [["물에 들어가는 열",num(p)+"W",1],["끓기까지",mins(336000/p),0],["물이 줄어요","분당 "+r1(p*60/2260)+"g",1]]; }
      if(s===4) return [["끓는점",(100+dTb(S)).toFixed(2)+"도",1],["오른 값","+"+dTb(S).toFixed(2)+"도",1]];
      if(s===5) return [["끓는점",r1(boilAt(S.kp))+"도",1],["조림 시간",mins(cook(S.kp)*60),1]];
      const a=foam(S); return [["거품 높이",r1(a.f)+"cm",1],["빈 곳",r1(a.free)+"cm",1],["결과",a.over?"넘쳐요":"괜찮아요",0]]; },
    steps:[
      {n:"데우는 열",k:"직접 해보기",h:"물을 데우는 데 드는 열",
       b:`<p>물을 데우려면 열이 필요해요. 물 <b>1kg을 1도</b> 올리는 데 약 <b>4.2kJ</b>이 들어요. 양과 온도 차이를 곱하면 돼요.</p>`,
       c:S=>ctl(range("물 양","m",S.m,.5,3,.5,S.m+"L","적게","많이")+range("처음 물 온도","T0",S.T0,5,40,5,S.T0+"도","차가운 물","미지근한 물"))+`<p>${S.m}kg × 4.2kJ × ${100-S.T0}도 = <b>${num(Q1(S))}kJ</b>이에요. 1초에 1kJ을 주는 불(1kW)이면 <b>${mins(Q1(S))}</b>이 걸려요.</p>`,
       r:`전기 포트는 열이 물에 거의 다 들어가서 빨라요. 가스불은 열이 옆으로 새는 몫이 커요.`,legend:"물 1L는 1kg으로 보고 계산했어요.",
       scene:S=>{ const n=Math.ceil(Q1(S)/100), p=pot("po",-190,0,20,{lv:.3+S.m*.17}); return {B:[stove("st",-190,0,.6),p,...seq(n,i=>({id:"k"+i,x:10+(i%6)*40,y:-30+Math.floor(i/6)*44,z:0,w:34,d:34,h:16,tone:"bad",delay:i*30}))],L:[above(p,`물 ${S.m}L, ${S.T0}도`),{id:"kl",x:110,y:-8,z:16,dy:-44,text:`${num(Q1(S))}kJ (한 칸 100kJ)`,tone:"sun"}],V:[[-190,0,160],[260,60,0]]}; }},
      {n:"끓는 모습",k:"직접 해보기",h:"기포는 온도에 따라 달라요",
       b:`<p>바닥에서 올라오는 첫 기포는 물에 녹아 있던 <b>공기</b>예요. 물 자체가 수증기가 되는 <b>끓음</b>은 100도에서 일어나요.</p>`,
       c:S=>ctl(range("물 온도","bt",S.bt,20,100,5,S.bt+"도","찬물","끓는 물"))+`<p>${STX[stg(S.bt)]}</p>`,
       scene:S=>{ const g=stg(S.bt), p=pot("po",-190,0,20,{lv:.6,bub:[0,4,8,12,22][g],bs:[0,2.2,2.8,4,5.2][g],steam:[0,0,0,1,3][g]}), t=bar("tm",90,0,12+S.bt*1.4,S.bt>=100?"bad":"sun"); return {B:[stove("st",-190,0,.5),p,t],L:[under(p,STG[g],{tone:"sun"}),above(t,S.bt+"도")],V:[[-190,0,170],[90,0,160]]}; }},
      {n:"온도 멈춤",k:"직접 해보기",h:"끓는 동안 온도가 그대로예요",
       b:`<p>끓기 시작하면 불의 열은 온도를 올리는 대신 물을 <b>수증기로 바꾸는 데</b> 써요. 1kW 불에 물 1L를 올려 두었어요.</p>`,
       c:S=>{ const a=sim3(S); return ctl(range("불을 켠 시간","tm",S.tm,0,30,1,S.tm+"분","방금","30분"))+`<p>${S.tm}분 뒤 물은 <b>${Math.round(a.T)}도</b>, 남은 물은 <b>${num(1000-a.gone)}g</b>이에요. ${a.T<100?"아직 데워지는 중이라 온도가 올라요.":"끓은 뒤로는 온도가 그대로이고 물만 줄어요."}</p>`; },
       r:`물 1kg을 수증기로 바꾸는 데 약 2,260kJ이 들어요. 1도 올리는 열의 500배쯤이에요.`,legend:"1kW 불의 열이 모두 물에 들어간다고 보고 계산했어요.",
       scene:S=>{ const a=sim3(S), rem=1000-a.gone, boil=a.T>=100, p=pot("po",-190,0,20,{lv:.25+.4*rem/1000,bub:boil?16:a.T>=70?6:0,bs:boil?5:2.5,steam:boil?3:0}), t=bar("tm",60,0,10+a.T*1.4,boil?"bad":"sun"), w=bar("wl",190,0,6+rem*.14,"acc"); return {B:[stove("st",-190,0,.6),p,t,w],L:[above(t,Math.round(a.T)+"도"),above(w,"물 "+num(rem)+"g",{tone:"mute"}),under(t,"온도"),under(w,"남은 물")],V:[[-190,0,170],[190,0,170]]}; }},
      {n:"불 조절",k:"직접 해보기",h:"센 불을 써도 온도는 같아요",
       b:`<p>이미 끓는 물에 불을 더 세게 해 볼게요. 온도는 달라질까요? 냄비 크기도 열을 받는 양을 바꿔요.</p>`,
       c:S=>{ const p=pw(S.pw,S.D); return ctl(range("불 세기","pw",S.pw,20,100,10,S.pw+"%","약한 불","센 불")+range("냄비 지름","D",S.D,14,26,2,S.D+"cm","작은 냄비","큰 냄비"))+`<p>물에 들어가는 열은 약 <b>${num(p)}W</b>예요. 온도는 <b>100도</b> 그대로이고, 물이 1분에 약 <b>${r1(p*60/2260)}g</b> 줄어요. ${S.D<=16||S.D>=24?"냄비가 너무 작으면 불꽃이 새고, 너무 크면 겉으로 열이 나가요.":"불꽃이 바닥에 잘 맞아요."}</p>`; },
       r:`센 불은 끓는 속도를 올리지 않고 수증기만 빨리 만들어요. 끓은 뒤에는 불을 줄여도 괜찮아요.`,legend:"가스불 3kW, 지름 20cm 냄비일 때 열의 55%가 물에 들어간다고 정한 예시예요.",
       scene:S=>{ const p=pw(S.pw,S.D), po=pot("po",-205,0,S.D,{lv:.55,bub:Math.round(p/70),bs:4.5,steam:Math.ceil(p/500)}), t=bar("tm",50,0,152,"bad"), e=bar("ev",180,0,6+p*60/2260*3,"acc"); return {B:[stove("st",-205,0,S.pw/100,170),po,t,e],L:[above(t,"100도"),above(e,"분당 "+r1(p*60/2260)+"g",{tone:"mute"}),under(t,"온도"),under(e,"줄어드는 물")],V:[[-205,0,190],[180,0,170]]}; }},
      {n:"소금 설탕",k:"직접 해보기",h:"넣으면 끓는점이 조금 올라요",
       b:`<p>물에 무언가 녹이면 끓는점이 <b>조금</b> 올라요. 녹은 알갱이 수가 많을수록 올라요. 소금은 둘로 갈라지고 알갱이가 작아서 같은 무게면 설탕보다 훨씬 많이 올려요.</p>`,
       c:S=>ctl(picks("무엇을 넣을까요?","sk",["소금","설탕"],S.sk)+range("물 1L에 넣은 양","sg",S.sg,0,150,10,S.sg+"g","없음","많이"))+`<p>${S.sg?`${S.sk?"설탕":"소금"} ${S.sg}g이면 끓는점이 <b>${(100+dTb(S)).toFixed(2)}도</b>예요. 소금 한 숟가락(15g)은 0.26도쯤 올려요.`:"맹물은 100도에서 끓어요."} 국에 소금을 넣는 건 간을 맞추려는 거예요.</p>`,
       legend:"막대는 99도부터 눈금을 그렸어요. 묽은 용액의 끓는점 오름 식으로 계산했어요.",
       scene:S=>{ const d=dTb(S), p=pot("po",-190,0,20,{lv:.6,bub:S.sg?5:0,bs:3}), a=bar("a",110,0,50,"sun"), b=bar("b",240,0,50+d*45,"bad"); return {B:[stove("st",-190,0,.4),p,a,b,...seq(Math.round(S.sg/15),i=>({id:"cu"+i,x:-100+(i%5)*20,y:84+Math.floor(i/5)*20,z:0,w:16,d:16,h:12,tone:S.sk?"sun":"",delay:i*20}))],L:[under(a,"맹물 100도",{tone:"mute"}),above(b,(100+d).toFixed(2)+"도"),under(p,S.sg?(S.sk?"설탕 ":"소금 ")+S.sg+"g":"맹물",{tone:"mute"})],V:[[-190,0,160],[240,0,200]]}; }},
      {n:"압력솥",k:"직접 해보기",h:"세게 누르면 더 뜨겁게 끓어요",
       b:`<p>물이 끓는 온도는 누르는 힘(<b>압력</b>)에 따라 달라요. 압력솥은 수증기를 가둬 100도 넘게 끓여서 질긴 음식을 빨리 익혀요.</p>`,
       c:S=>ctl(range("솥 안의 압력","kp",S.kp,70,230,10,S.kp+"kPa","높은 산","압력솥"))+`<p>이 압력에서 물은 <b>${r1(boilAt(S.kp))}도</b>에 끓어요. 100도에서 60분 걸리는 조림이라면 약 <b>${mins(cook(S.kp)*60)}</b>이 걸려요. 평지는 약 101kPa이에요.</p>`,
       r:`산 위의 끓는점은 4장 라면에서 직접 해 봐요. 압력솥은 추가 움직이는지 확인하고, 압력이 다 빠진 뒤에 열어요.`,legend:"온도가 10도 오를 때마다 익는 속도가 2배 빨라진다고 정한 예시예요.",
       scene:S=>{ const T=boilAt(S.kp), c=S.kp>110, t=bar("tm",70,0,10+T*1.3,c?"bad":"sun"), k=bar("ck",200,0,6+cook(S.kp)*1.3,"acc"); return {B:[stove("st",-190,0,.6),pot("po",-190,0,20,{lv:.55,lid:c?1:0,wt:c?1:0,bub:c?0:8,steam:c?0:2}),t,k],L:[above(t,r1(T)+"도"),above(k,mins(cook(S.kp)*60),{tone:"mute"}),under(t,"끓는점"),under(k,"조림 시간")],V:[[-190,0,160],[200,0,200]]}; }},
      {n:"넘치는 때",k:"직접 해보기",h:"거품이 올라 넘치는 때",
       b:`<p>전분이나 단백질이 녹은 물은 거품이 쉽게 안 터져요. 불이 셀수록 올라오는 수증기가 많아 <b>끓어 넘쳐요</b>.</p>`,
       c:S=>{ const a=foam(S); return ctl(range("불 세기","fw",S.fw,20,100,10,S.fw+"%","약한 불","센 불")+picks("무엇을 끓일까요?","ft",FT.map(f=>f[0]),S.ft))+`<p>거품이 <b>${r1(a.f)}cm</b> 올라오고 냄비 위쪽 빈 곳은 ${r1(a.free)}cm예요. ${a.over?"거품이 넘쳐요! 불을 줄이고 뚜껑을 열어요.":"넘치지 않아요."}</p>`; },
       r:`젓가락을 냄비 위에 걸쳐 두면 거품이 터져서 도움이 돼요. 끓는 냄비 곁을 떠나지 않아요.`,legend:"지름 18cm 냄비에 물 1.5L를 넣었어요. 거품이 사라지는 시간은 예시 값이에요.",
       scene:S=>{ const a=foam(S), po=pot("po",-190,0,18,{lv:a.lv,foam:a.f*6.2,bub:10,bs:4,steam:2}), f=bar("f",50,0,6+a.f*10,a.over?"bad":"sun"), e=bar("e",180,0,6+a.free*10,"acc"); return {B:[stove("st",-190,0,S.fw/100),po,f,e],L:[above(f,"거품 "+r1(a.f)+"cm",{tone:a.over?"bad":"mute"}),above(e,"빈 곳 "+r1(a.free)+"cm",{tone:"mute"})],V:[[-190,0,170],[180,0,180]]}; }}
    ]};
})();

/* ═════════ 기름에 튀기기 ═════════ */
const FRY=(()=>{
  const AL=1.4e-7, tin=(T,L)=>{ const h=L/2000; return h*h/(AL*2.4674)*Math.log(1.2732*(T-5)/(T-75)); }, tb=T=>120*2**((160-T)/15);
  const FOODS=[["얇은 채소",5],["새우",12],["닭 조각",20]], OIL="#efc95a";
  const vd=r=>r<.4?0:r<1.5?1:r<2.5?2:3, VT=["","sun","dark","bad"], VW=["하얘요","황금색이에요","짙은 갈색이에요","타요"];
  const piece=(id,cx,cy,L,F)=>{ const s=Math.round(26+L*3), c=s-26; return [{id:id+"s",x:cx-s/2,y:cy-s/2,z:0,w:s,d:s,h:30,...CYL,tone:VT[vd(F)]},{id:id+"c",x:cx-c/2,y:cy-c/2,z:0,w:c,d:c,h:32,...CYL,tone:""}]; };
  const a2=S=>{ const L=FOODS[S.ft][1], i=tin(S.To,L), b=tb(S.To); return {i,b,r:i/b}; };
  const cd=S=>S.cb*33;
  const mix=S=>{ const mo=S.oil*.92*2.0, mf=S.fo/1000*3.5*.35, T=(mo*180+mf*5)/(mo+mf); return {T,rec:(mo+mf)*(180-T)/1.5}; };
  const way=S=>{ const L=S.th; if(S.way===0){ const i=tin(190,L); return {F:i/tb(190),t:i,crisp:1,bars:[[190,i,"bad"]]}; } if(S.way===1){ const i=tin(150,L); return {F:i/tb(150),t:i,crisp:0,bars:[[150,i,"sun"]]}; } const i=tin(130,L); return {F:i/tb(130)+15/tb(190),t:i+15,crisp:1,bars:[[130,i,"sun"],[20,180,"acc"],[190,15,"bad"]]}; };
  const smoke=u=>230-8*u, oc=u=>`rgb(${[240,214,106].map((v,i)=>Math.round(v+([122,75,23][i]-v)*u/10))})`;
  const ft=T=>Math.max(.15,Math.min(1,(T-100)/130));
  return {id:"fry",title:"기름에 튀기기",sub:"뜨거운 기름이 음식 겉을 바삭하게 만드는 과정이에요.",legend:SIM,key:"튀김 기름 온도 튀김옷 수증기 두 번 튀기기 발연점 기름 튐",
    init:()=>({step:0,ft:1,To:170,cb:3,ct:60,fo:300,oil:1,way:2,th:20,us:0,wm:5}),enter:()=>{},acts:{},
    goals:[["물과 기름의 온도 차이",0],["재료에 맞는 기름 온도",1],["튀김옷에서 수증기가 나가는 길",2],["많이 넣으면 식는 기름",3],["두 번 튀기는 까닭",4],["오래 쓴 기름이 달라지는 점",5],["물이 닿으면 위험한 까닭",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["물의 끓는점","100도",0],["튀김 기름","약 180도",1]];
      if(s===1){ const a=a2(S); return [["기름 온도",S.To+"도",1],["속이 익는 시간",mins(a.i),1],["겉이 갈색 되는 시간",mins(a.b),1]]; }
      if(s===2){ const r=Math.max(0,1-S.ct/cd(S)); return [["튀긴 시간",mins(S.ct),1],["남은 물",Math.round(r*100)+"%",1],["다 빠지는 때",mins(cd(S)),0]]; }
      if(s===3){ const m=mix(S); return [["넣은 직후 기름",Math.round(m.T)+"도",1],["다시 180도까지",mins(m.rec),1]]; }
      if(s===4){ const w=way(S); return [["속이 익는 시간",mins(w.t),1],["겉 색",VW[vd(w.F)].replace("이에요",""),1],["겉 바삭함",w.crisp?"바삭":"덜 바삭",1]]; }
      if(s===5) return [["쓴 횟수",S.us+"번",1],["연기 나는 온도","약 "+smoke(S.us)+"도",1]];
      return [["물",S.wm+"mL",1],["수증기",num(S.wm*2.06)+"L",1]]; },
    steps:[
      {n:"기름의 힘",k:"개념",h:"기름은 물보다 훨씬 뜨거워져요",
       b:`<p>물은 100도에서 끓어 날아가요. 기름은 끓지 않고 <b>180도</b>쯤까지 뜨거워져서, 음식 겉의 물이 다 날아가면 겉이 140도를 넘어 갈색이 돼요.</p>`,
       r:`연기가 나기 시작하는 온도(발연점)를 넘기면 안 돼요. 그래서 튀김에는 온도계가 꼭 필요해요.`,legend:"140도는 1장 첫 레슨과 고기 굽기에서 배운 갈색 반응이 시작하는 온도예요.",
       scene:()=>{ const w=pot("pw",-170,0,18,{lv:.6,bub:22,bs:5,steam:3}), o=pot("po",150,0,18,{lv:.6,lc:OIL,bub:6,bs:3}), a=bar("a",-30,0,90,"sun"), b=bar("b",285,0,154,"bad"); return {B:[stove("s1",-170,0,.6,130),stove("s2",150,0,.7,130),w,o,a,b],W:[{p:[[-60,0,122],[330,0,122]],tone:"mute",over:1}],L:[above(a,"100도"),above(b,"180도"),under(w,"물",{tone:"mute"}),under(o,"기름",{tone:"mute"}),{id:"l140",x:330,y:0,z:122,dy:-22,text:"140도부터 갈색",tone:"sun"}],V:[[-170,0,170],[300,0,200]]}; }},
      {n:"기름 온도",k:"직접 해보기",h:"재료에 맞는 기름 온도 고르기",
       b:`<p>두꺼운 재료는 속이 익는 동안 겉이 타기 쉬워요. 속이 익는 시간과 겉이 <b>갈색이 되는 시간</b>이 비슷할 때가 가장 좋아요.</p>`,
       c:S=>{ const a=a2(S), w=a.r<.4?"속은 이미 익었는데 겉에 색이 안 나요. 기름을 더 뜨겁게 해 보세요.":a.r<1.5?"속이 익을 때 겉도 황금색이에요. 잘 맞았어요!":a.r<2.5?"속이 익을 때 겉이 꽤 짙어요. 기름을 조금 낮춰 보세요.":"속이 익기 전에 겉이 먼저 타요. 기름을 낮춰요."; return ctl(picks("재료","ft",FOODS.map(f=>f[0]+" "+f[1]+"mm"),S.ft)+range("기름 온도","To",S.To,140,200,10,S.To+"도","낮게","높게"))+`<p>${w}</p>`; },
       legend:"속 75도까지 익는 시간을 열이 퍼지는 식으로 계산했어요. 갈색 시간은 예시 값이에요.",
       scene:S=>{ const a=a2(S), L=FOODS[S.ft][1], p=pot("po",-215,0,18,{lv:.6,lc:OIL,bub:6,bs:3}), i=bar("i",-50,0,4+a.i*.4,"sun"), b=bar("b",130,0,4+a.b*.4,"acc"); return {B:[stove("st",-215,0,ft(S.To),130),p,i,b,...piece("fd",250,0,L,a.r)],L:[above(i,mins(a.i)),above(b,mins(a.b),{tone:"mute"}),under(i,"속 익는 시간"),under(b,"갈색 시간")],V:[[-215,0,150],[250,0,180]]}; }},
      {n:"튀김옷",k:"직접 해보기",h:"수증기가 빠져나가는 길",
       b:`<p>튀김옷에는 물이 들어 있어요. 이 물이 <b>수증기</b>가 되어 빠져나가며 거품을 만들고, 그 길이 구멍으로 남아 바삭해져요.</p>`,
       c:S=>{ const r=Math.max(0,1-S.ct/cd(S)), w=!S.ct?"아직 기름에 넣기 전이에요. 시간을 늘려 보세요.":r>.5?"거품이 세차게 올라와요. 튀김옷의 물이 빠져나가는 중이에요.":r>0?"거품이 잦아들어요. 물이 거의 빠졌어요.":S.ct<=cd(S)*1.8?"거품이 거의 멈췄어요. 물이 다 빠져 바삭해요. 건질 때예요.":"너무 오래 튀겼어요. 색이 짙어지고 쓴맛이 나요."; return ctl(range("튀김옷 두께","cb",S.cb,1,5,1,S.cb+"mm","얇게","두껍게")+range("튀긴 시간","ct",S.ct,0,200,10,mins(S.ct),"방금","3분"))+`<p>${w}</p>`; },
       r:`거품 소리가 잦아드는 것은 물이 다 빠졌다는 신호예요. 두꺼운 튀김옷은 그만큼 오래 걸려요.`,legend:"튀김옷 1mm의 물이 날아가는 데 약 33초 걸린다고 정한 예시예요.",
       scene:S=>{ const r=Math.max(0,1-S.ct/cd(S)), n=Math.ceil(r*3), s=44+S.cb*6, p=pot("po",-150,0,22,{lv:.6,lc:OIL,bub:r>0?4+Math.round(r*10):0,bs:3.5}), w=bar("w",150,0,6+r*120,"acc"), t=S.ct>cd(S)*1.8?"dark":S.ct>=cd(S)?"sun":""; return {B:[stove("st",-150,0,.7,150),p,{id:"fd",x:-150-s/2,y:-s/2,z:ZP+36,w:s,d:s,h:24,...CYL,tone:t},w],W:seq(n,i=>({p:[[-150+(i-(n-1)/2)*16,0,ZP+66],[-150+(i-(n-1)/2)*16,0,ZP+130]],tone:"mute",arrow:1,over:1})),L:[above(w,"남은 물 "+Math.round(r*100)+"%",{tone:"mute"}),under(w,"튀김옷 속 물")],V:[[-150,0,200],[150,0,150]]}; }},
      {n:"식는 기름",k:"직접 해보기",h:"한꺼번에 넣으면 기름이 식어요",
       b:`<p>180도 기름에 차가운 재료를 넣으면 기름 온도가 뚝 떨어져요. 기름이 식으면 겉이 마르기 전에 기름을 먹어서 눅눅해져요.</p>`,
       c:S=>{ const m=mix(S); return ctl(range("한꺼번에 넣는 양","fo",S.fo,50,600,50,S.fo+"g","조금","많이")+range("기름 양","oil",S.oil,.5,2,.25,S.oil+"L","적게","많이"))+`<p>냉장고에서 꺼낸 재료를 넣으면 기름이 <b>${Math.round(m.T)}도</b>로 떨어져요. ${m.T>=160?"바삭하게 튀겨져요.":m.T>=140?"기름이 빨리 식어서 눅눅해지기 쉬워요. 나눠서 넣어요.":"너무 식었어요. 반으로 나눠서 넣어요."} 다시 180도까지 <b>${mins(m.rec)}</b> 걸려요.</p>`; },
       r:`얼린 재료나 물기가 많은 재료는 물이 날아가며 열을 더 가져가서 더 많이 떨어져요.`,legend:"기름 비열 2kJ, 재료 비열 3.5kJ. 처음 1분에는 재료 겉의 3분의 1이 데워진다고 정했어요.",
       scene:S=>{ const m=mix(S), n=Math.round(S.fo/50), p=pot("po",-215,0,18,{lv:.3+S.oil*.17,lc:OIL,bub:6,bs:3}), a=bar("a",110,0,10+180*.7,"sun"), b=bar("b",240,0,10+m.T*.7,m.T>=160?"sun":"bad"); return {B:[stove("st",-215,0,.8,130),p,part("pad","tr",-40,0,{w:120,d:110,h:6}),...seq(n,i=>({id:"f"+i,x:-82+(i%4)*28,y:-44+Math.floor(i/4)*28,z:6,w:24,d:24,h:14,...CYL,tone:"sun",delay:i*15})),a,b],L:[above(a,"180도",{tone:"mute"}),above(b,Math.round(m.T)+"도",{tone:m.T>=160?"":"bad"}),under(a,"넣기 전"),under(b,"넣은 직후")],V:[[-215,0,150],[240,0,170]]}; }},
      {n:"두 번 튀김",k:"직접 해보기",h:"낮은 기름과 센 기름을 나눠 써요",
       b:`<p>두꺼운 재료는 센 기름에서 겉이 먼저 타요. 그래서 낮은 온도로 속을 익히고, 쉬었다가 센 기름에 잠깐 더 튀겨요. 이게 <b>두 번 튀기기</b>예요.</p>`,
       c:S=>{ const w=way(S); return ctl(picks("튀기는 방법","way",["센 기름 한 번","약한 기름 한 번","두 번"],S.way)+range("재료 두께","th",S.th,10,30,5,S.th+"mm","얇게","두껍게"))+`<p>${mins(w.t)} 튀기면 겉은 <b>${VW[vd(w.F)]}</b> ${w.crisp?"끝에 센 기름이라 바삭해요.":"기름이 약해서 겉이 덜 바삭해요."}</p>`; },
       r:`쉬는 동안 속의 열이 퍼지고 겉의 물기도 마르면서 두 번째 튀김이 더 바삭해져요.`,legend:"센 기름 190도, 약한 기름 150도, 두 번은 130도에서 속을 익히고 3분 쉰 뒤 190도에서 15초예요. 계산한 값이에요.",
       scene:S=>{ const w=way(S), L=S.th, bs=w.bars.map(([T,sec,m],i)=>bar("t"+i,-190+i*130,0,10+T*.75,m)); return {B:[...bs,...piece("fd",270,0,L,w.F)],L:[...bs.map((b,i)=>above(b,w.bars[i][0]===20?"3분 쉬기":`${w.bars[i][0]}도 ${mins(w.bars[i][1])}`,{tone:i%2?"mute":""}))],V:[[-190,0,170],[270,0,60]]}; }},
      {n:"오래 쓴 기름",k:"직접 해보기",h:"쓸수록 연기가 일찍 나요",
       b:`<p>기름은 여러 번 쓰면 조금씩 변해요. 색이 짙어지고 거품이 오래 가고, 연기가 나기 시작하는 온도(<b>발연점</b>)가 내려가요.</p>`,
       c:S=>ctl(range("튀긴 횟수","us",S.us,0,10,1,S.us+"번","새 기름","많이 씀"))+`<p>${S.us?`${S.us}번 쓴 기름은 약 ${smoke(S.us)}도부터 연기가 나요. ${smoke(S.us)<=180?"튀김 온도 180도에서 이미 연기가 나요. 새 기름으로 바꿔요.":"아직은 괜찮지만 색이 짙어져요."}`:"새 기름은 대략 230도 근처에서 연기가 나요."}</p>`,
       r:`튀김 부스러기를 걸러 내고 식힌 뒤 뚜껑을 덮어 서늘한 곳에 둬요. 새 기름과 섞으면 빨리 상해요.`,legend:"발연점이 한 번에 8도씩 내려간다고 정한 예시예요. 실제는 기름과 쓰는 법에 따라 달라요.",
       scene:S=>{ const sm=smoke(S.us), k=sm<=180?Math.ceil((180-sm)/15)+1:0, p=pot("po",-190,0,20,{lv:.6,lc:oc(S.us),bub:3+S.us,bs:3,smoke:Math.min(5,k)}), a=bar("a",60,0,sm*.65,sm<=180?"bad":"sun"), b=bar("b",190,0,180*.65,"acc"); return {B:[stove("st",-190,0,.7),p,a,b],L:[above(a,"연기 "+sm+"도",{tone:sm<=180?"bad":""}),above(b,"튀김 180도",{tone:"mute"})],V:[[-190,0,170],[190,0,150]]}; }},
      {n:"물과 기름",k:"직접 해보기",h:"물이 닿으면 튀는 까닭",
       b:`<p>물이 뜨거운 기름 속으로 가라앉으면 순식간에 수증기가 돼요. 부피가 약 <b>2,000배</b>로 커져서 기름이 사방으로 튀어요.</p>`,
       c:S=>ctl(range("기름에 들어간 물","wm",S.wm,1,20,1,S.wm+"mL","한 방울","한 컵의 일부"))+`<p>물 ${S.wm}mL가 180도 기름에서 수증기가 되면 약 <b>${num(S.wm*2.06)}L</b>예요. 1L 우유갑 ${num(S.wm*2.06)}개쯤이에요. 직접 해 보면 안 돼요.</p>`,
       r:`젖은 재료는 물기를 닦아 넣고, 가장자리에서 천천히 놓아요. 불이 나면 물을 붓지 말고 불을 끄고 뚜껑을 덮어요.`,legend:"물 1g은 180도에서 약 2.06L의 수증기가 돼요. 기체 법칙으로 계산했어요.",
       scene:S=>{ const V=S.wm*2.06, d=14+S.wm*1.2, p=pot("po",-150,0,22,{lv:.6,lc:OIL,bub:6,bs:3,steam:Math.min(5,1+Math.ceil(S.wm/4))}), b=bar("v",160,0,6+V*3.2,"bad"); return {B:[stove("st",-150,0,.7,150),p,{id:"dr",x:-150-d/2,y:-d/2,z:ZP+140,w:d,d:d,h:d,...CYL,tone:"acc"},b],W:[{p:[[-150,0,ZP+130],[-150,0,ZP+80]],tone:"bad",arrow:1,over:1}],L:[above(b,"수증기 "+num(V)+"L",{tone:"bad"}),{id:"nw",x:-150,y:0,z:ZP+154,dy:-30,text:"물 "+S.wm+"mL",tone:"mute"},under(p,"넣지 마세요",{tone:"bad"})],V:[[-150,0,230],[160,0,170]]}; }}
    ]};
})();

/* ═════════ 수증기로 찌기 ═════════ */
const STEAM=(()=>{
  const AL=1.4e-7, cubeT=s=>(s/100)**2/(3*Math.PI**2*AL)*2.8;
  const FD=[["감자",90,20],["생선 살",63,5]];
  const rate=lid=>3000*.6*(lid?.6:.5)*60/2260;
  const tiers=memo((pw,n)=>{ const r=3000*pw/100*.6/2260, T=[20,20,20], done=[Infinity,Infinity,Infinity]; for(let t=1;t<=3600;t++){ let fl=r; for(let k=0;k<n;k++) if(T[k]<85){ const c=.35*fl; T[k]+=c*2.26/1.7; fl-=c; if(T[k]>=85&&done[k]===Infinity) done[k]=t; } } return done.slice(0,n); });
  const NM=[["한 칸"],["아래","위"],["아래","가운데","위"]];
  const loss=S=>1-Math.exp(-(S.sw?.01:.05)*(6/S.lz)*Math.sqrt(S.lt));
  const OP=[["몸 쪽으로 활짝","김이 얼굴과 손으로 곧장 와요. 화상 위험이 커요."],["먼 쪽부터 살짝","김이 몸 반대쪽으로 빠져요. 마른 장갑을 끼면 더 안전해요."],["젖은 행주로 잡고","젖은 행주는 열을 금방 전해서 손이 데어요. 마른 것을 써요."]];
  const tone=(T,d)=>T>=d?"":T>=d-15?"sun":"bad", COLOR="빨강 덜 익음 · 노랑 거의 익음 · 흰색 다 익음";
  const spot=(S)=>{ const fd=FD[S.food], L=S.tk*10, sl=slab(3000,L,fd[2],100,90); return {sl,fd,done:reach(sl,v=>v>=fd[1]),p:sl[Math.min(90,S.tt)]}; };
  return {id:"steam",title:"수증기로 찌기",sub:"물이 아니라 김으로 익히면 무엇이 달라질까요?",legend:SIM,key:"찜 수증기 응축 증발열 삶기 찜통 뚜껑 화상",
    init:()=>({step:0,sm:10,sz:4,pw:60,wa:500,lid:1,tk:2,tt:10,food:0,tn:2,sw:0,lz:4,lt:15,mg:3,op:0}),enter:()=>{},acts:{},
    goals:[["수증기가 내놓는 열",0],["삶기와 찌기 견주기",1],["뚜껑과 김 구멍의 역할",2],["두께별 찌는 시간 계산",3],["여러 칸에 겹쳐 찌기",4],["영양과 모양이 남는 까닭",5],["김에 데지 않는 법",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["수증기가 내는 열",r1(S.sm*2.26)+"kJ",1],["뜨거운 물이 내는 열",r1(S.sm*.168)+"kJ",0]];
      if(s===1){ const P=3000*S.pw/100*.5; return [["삶기 준비",mins(672000/P),0],["찌기 준비",mins(100800/P),1],["익는 시간",mins(cubeT(S.sz)),1]]; }
      if(s===2){ const r=rate(S.lid); return [["수증기",`분당 ${r1(r)}g`,1],["물이 바닥나는 때",mins(S.wa/r*60),1]]; }
      if(s===3){ const a=spot(S); return [["가운데 온도",Math.round(a.p[10])+"도",1],["다 익는 시간",a.done<Infinity?mins(a.done):"90분 넘게",1]]; }
      if(s===4){ const d=tiers(S.pw,S.tn+1); return d.map((v,i)=>[NM[S.tn][i]+" 칸",mins(v),i===d.length-1?1:0]); }
      if(s===5){ const l=loss(S); return [["빠져나간 양",Math.round(l*100)+"%",1],["남은 양",Math.round((1-l)*100)+"%",1]]; }
      return [["닿은 김",r1(S.mg/10)+"g",1],["피부가 오르는 온도",r1(S.mg*6.46)+"도",1]]; },
    steps:[
      {n:"숨은 열",k:"직접 해보기",h:"수증기가 닿으면 내놓는 열",
       b:`<p>수증기는 차가운 곳에 닿으면 물로 돌아가요. 이때 끓일 때 받았던 열을 <b>고스란히 내놓아요</b>. 같은 무게의 뜨거운 물보다 훨씬 많아요.</p>`,
       c:S=>ctl(range("닿는 수증기","sm",S.sm,1,30,1,S.sm+"g","조금","많이"))+`<p>수증기 ${S.sm}g은 <b>${r1(S.sm*2.26)}kJ</b>을 내놓아요. 100도 물 ${S.sm}g이 60도로 식을 때는 ${r1(S.sm*.168)}kJ뿐이에요. 감자 200g은 각각 <b>${r1(S.sm*2.26/.68)}도</b>와 ${r1(S.sm*.168/.68)}도 올라요.</p>`,
       r:`물 1g이 수증기가 될 때 받은 열이 약 2.26kJ이에요. 그 열이 찜통 안에서 음식으로 옮겨 가요.`,legend:"감자 200g의 비열을 3.4kJ/kg로 보고 계산했어요.",
       scene:S=>{ const a=S.sm*2.26/.68, w=S.sm*.168/.68, A=pot("pa",-230,-95,10,{lv:.3}), B=pot("pb",-230,95,10,{lv:.12,steam:5}); return {B:[A,B,{id:"va",x:-90,y:-120,z:0,w:50,d:50,h:28,...CYL,tone:"sun"},{id:"vb",x:-90,y:70,z:0,w:50,d:50,h:28,...CYL,tone:"sun"},bar("ba",140,-95,6+w*2.2,"acc"),bar("bb",140,95,6+a*2.2,"bad")],W:[{p:[[-170,-95,40],[-110,-95,40]],tone:"acc",arrow:1,over:1},{p:[[-170,95,40],[-110,95,40]],tone:"bad",arrow:1,over:1}],L:[under(A,"100도 물 "+S.sm+"g",{tone:"mute"}),under(B,"수증기 "+S.sm+"g",{tone:"mute"}),{id:"ta",x:140,y:-95,z:6+w*2.2,dy:-30,text:"+"+r1(w)+"도"},{id:"tb",x:140,y:95,z:6+a*2.2,dy:-30,text:"+"+r1(a)+"도",tone:"bad"}],V:[[-230,-160,0],[140,160,170]]}; }},
      {n:"삶기 찌기",k:"직접 해보기",h:"삶기와 찌기를 견주어요",
       b:`<p>감자가 익는 시간은 둘이 비슷해요. 달라지는 건 <b>준비</b>예요. 삶으려면 물 2L를, 찌려면 물 300mL만 데우면 돼요.</p>`,
       c:S=>{ const P=3000*S.pw/100*.5, ck=cubeT(S.sz); return ctl(range("감자 한 변","sz",S.sz,2,6,1,S.sz+"cm","작게","크게")+range("불 세기","pw",S.pw,20,100,10,S.pw+"%","약한 불","센 불"))+`<p>가운데까지 익는 데 둘 다 약 <b>${mins(ck)}</b>이에요. 물이 끓기까지는 삶기 ${mins(672000/P)}, 찌기 ${mins(100800/P)}이 걸려요.</p>`; },
       legend:"정육면체 감자의 가운데가 90도가 될 때까지 열이 퍼지는 식으로 계산했어요. 가스불 열의 50%가 물에 들어가요.",
       scene:S=>{ const P=3000*S.pw/100*.5, wb=672000/P, ws=100800/P, ck=cubeT(S.sz), c=S.sz*5.5, bw=bar("w1",140,0,4+wb*.05,"acc"), bc=bar("c1",140,0,4+ck*.05,"sun",{z:4+wb*.05}), sw=bar("w2",260,0,4+ws*.05,"acc"), sc=bar("c2",260,0,4+ck*.05,"sun",{z:4+ws*.05});
         return {B:[stove("s1",-250,0,S.pw/100,130),pot("p1",-250,0,20,{lv:.7,bub:10,bs:4,steam:2}),...[-1,0,1].map(k=>({id:"cb"+k,x:-250+k*30-c/2,y:-c/2,z:ZP+36,w:c,d:c,h:c,tone:"sun"})),stove("s2",-85,0,S.pw/100,130),pot("p2",-85,0,20,{lv:.15,bub:3,bs:3}),steamer("sm",-85,0,ZP+68,1,{lid:1,steam:2}),bw,bc,sw,sc],L:[{id:"l1",x:-250,y:0,z:ZP+78,dy:-40,text:"삶기 물 2L",tone:"mute"},{id:"l2",x:-85,y:0,z:ZP+120,dy:-34,text:"찌기 물 300mL",tone:"mute"},above(bc,"삶기 "+mins(wb+ck)),above(sc,"찌기 "+mins(ws+ck))],V:[[-250,0,150],[250,0,190]]}; }},
      {n:"뚜껑",k:"직접 해보기",h:"뚜껑과 김 구멍이 하는 일",
       b:`<p>찜통은 수증기가 안에 머물러야 해요. 뚜껑을 열면 김이 빠져나가고, 뚜껑의 작은 <b>김 구멍</b>은 압력이 쌓이는 걸 막아요.</p>`,
       c:S=>{ const r=rate(S.lid), t=S.wa/r*60; return ctl(range("냄비의 물","wa",S.wa,200,800,100,S.wa+"mL","적게","많이")+picks("뚜껑","lid",["열어 두기","덮기"],S.lid))+`<p>중간 불에서 수증기가 분당 약 <b>${r1(r)}g</b> 나와요. 물은 <b>${mins(t)}</b> 뒤에 바닥나요. ${t<600?"물이 모자라면 냄비가 타요. 끓는 물을 더 부어요.":"모자라기 전에 끓는 물을 더해요."}</p>`; },
       r:`찬물을 부으면 끓음이 멈추고 김이 줄어서 음식이 덜 익어요. 끓는 물을 더하는 게 좋아요.`,legend:"3kW 가스불의 60%로 켜고, 열의 50%(뚜껑을 덮으면 60%)가 물에 들어간다고 정했어요.",
       scene:S=>{ const r=rate(S.lid), t=S.wa/r, p=pot("po",-160,0,20,{lv:.1+S.wa/800*.55,bub:6,bs:3}), tb=bar("tb",150,0,6+t*4.4,t<10?"bad":"sun"); return {B:[stove("st",-160,0,.7),p,steamer("sm",-160,0,ZP+68,1,{lid:S.lid,steam:S.lid?1:4}),tb],L:[above(tb,mins(t*60),{tone:t<10?"bad":""}),under(tb,"물이 바닥나는 때"),...(S.lid?[{id:"vt",x:-160+28,y:0,z:ZP+68+60,dy:-40,text:"김 구멍",tone:"mute"}]:[])],V:[[-160,0,210],[150,0,170]]}; }},
      {n:"찌는 시간",k:"직접 해보기",h:"두께에 따라 시간이 달라져요",
       b:`<p>열은 겉에서 가운데로 천천히 걸어가요. 두께가 2배면 시간은 약 <b>4배</b>예요. 속이 목표 온도에 닿아야 다 익은 거예요.</p>`,
       c:S=>{ const a=spot(S), f=FD[S.food]; return ctl(picks("재료","food",FD.map(x=>x[0]+" "+x[1]+"도"),S.food)+range("두께","tk",S.tk,1,5,.5,S.tk+"cm","얇게","두껍게")+range("지난 시간","tt",S.tt,0,90,5,S.tt+"분","방금","90분"))+`<p>${S.tt}분 뒤 가운데는 <b>${Math.round(a.p[10])}도</b>예요. ${f[0]}이 ${f[1]}도까지 오르는 데 <b>${a.done<Infinity?mins(a.done):"90분 넘게"}</b> 걸려요.</p>`; },
       legend:COLOR+". 100도 김이 닿는 두께 방향 열 퍼짐으로 계산했어요.",
       scene:S=>{ const a=spot(S), w=8+S.tk*5, tot=w*9, B=seq(9,i=>({id:"sl"+i,x:-tot/2+i*w,y:-55,z:0,w:w-1,d:110,h:50,tone:tone(cut(a.p,i),a.fd[1])+" thin",delay:i*15}));
         return {B:[part("pad","pd",0,0,{w:tot+60,d:150,h:5,z:-5}),...B],L:[above(B[4],"가운데 "+Math.round(a.p[10])+"도",{tone:"sun"}),under(B[0],"겉 "+Math.round(a.p[0])+"도",{tone:"mute"}),{id:"th",x:0,y:55,z:0,dy:50,text:"두께 "+S.tk+"cm",tone:"mute"}],V:[[-160,-90,0],[160,90,90]]}; }},
      {n:"겹쳐 찌기",k:"직접 해보기",h:"위 칸은 더 늦게 익어요",
       b:`<p>찜통을 여러 칸 쌓으면 수증기는 아래 칸부터 열을 나눠 주고 올라가요. 그래서 위 칸에는 <b>남은 열</b>만 닿아요.</p>`,
       c:S=>{ const d=tiers(S.pw,S.tn+1); return ctl(picks("칸 수","tn",["1칸","2칸","3칸"],S.tn)+range("불 세기","pw",S.pw,20,100,10,S.pw+"%","약한 불","센 불"))+`<p>칸마다 85도가 되는 때: ${d.map((v,i)=>`${NM[S.tn][i]} ${mins(v)}`).join(", ")}. ${S.tn>0?"위 칸이 아래 칸보다 늦어요. 오래 걸리는 것을 아래에 둬요.":"한 칸이면 수증기가 모두 이 칸에 쓰여요."}</p>`; },
       r:`오래 걸리는 재료는 아래 칸에, 금방 익는 재료는 위 칸에 두거나 나중에 올려요.`,legend:"칸마다 음식 500g이 있고, 지나가는 수증기의 35%가 칸에 쓰인다고 정한 모형으로 계산했어요.",
       scene:S=>{ const n=S.tn+1, d=tiers(S.pw,n), mx=Math.max(...d.filter(isFinite),1), B=d.map((v,i)=>bar("t"+i,50+i*120,0,6+(isFinite(v)?v:mx)/mx*140,"sun",{w:40,d:40})); return {B:[stove("st",-190,0,S.pw/100),pot("po",-190,0,20,{lv:.5,bub:8,bs:3}),steamer("sm",-190,0,ZP+68,n,{lid:1,steam:2}),...B],L:B.map((b,i)=>(i%2?under:above)(b,`${NM[S.tn][i]} ${mins(d[i])}`,{tone:i===n-1?"":"mute"})),V:[[-190,0,ZP+68+n*34+50],[50+(n-1)*120,0,150]]}; }},
      {n:"남는 것",k:"직접 해보기",h:"영양과 모양이 남는 까닭",
       b:`<p>삶으면 <b>물에 녹는 것</b>이 국물로 빠져나가요. 찌면 덜 빠지고 모양도 지켜져요.</p>`,
       c:S=>{ const l=loss(S), ck=cubeT(S.lz), t=S.lt*60; return ctl(picks("방법","sw",["삶기","찌기"],S.sw)+range("감자 한 변","lz",S.lz,1,6,1,S.lz+"cm","작게","크게")+range("익힌 시간","lt",S.lt,1,40,1,S.lt+"분","짧게","길게"))+`<p>빠져나간 양은 약 <b>${Math.round(l*100)}%</b>예요. ${t<ck?"아직 덜 익었어요.":S.sw?"익었고 모양도 그대로예요.":t>ck*1.6?"너무 익어 모서리가 부서져요.":"익었어요. 빠진 것은 국물에 있어요."}</p>`; },
       legend:"빠져나가는 정도는 물에 닿는 넓이와 시간으로 어림한 예시 값이에요.",
       scene:S=>{ const l=loss(S), c=S.lz*6, p=pot("po",-170,0,20,{lv:S.sw?.12:.7,dots:S.sw?0:Math.round(l*24),steam:S.sw?2:1,bub:S.sw?0:4,bs:3}), cb=[-1,0,1].map(k=>({id:"cb"+k,x:-170+k*28-c/2,y:-c/2,z:S.sw?ZP+68+16:ZP+36,w:c,d:c,h:c,tone:"sun"})), a=bar("a",110,0,6+(1-l)*140,"sun"), b=bar("b",240,0,6+l*140,"acc"); return {B:[stove("st",-170,0,.6),p,...(S.sw?[steamer("sm",-170,0,ZP+68,1,{lid:0,steam:0})]:[]),...cb,a,b],L:[above(a,"남은 양 "+Math.round((1-l)*100)+"%"),above(b,"빠진 양 "+Math.round(l*100)+"%",{tone:"mute"})],V:[[-170,0,180],[240,0,170]]}; }},
      {n:"화상",k:"직접 해보기",h:"김에 데지 않는 법",
       b:`<p>수증기는 피부에서 물로 돌아가며 열을 한꺼번에 내놓아요. <b>끓는 물보다 더 심한 화상</b>을 입힐 수 있어요.</p>`,
       c:S=>ctl(picks("뚜껑 여는 법","op",["몸 쪽 활짝","먼 쪽 살짝","젖은 행주"],S.op)+range("피부에 닿은 김","mg",S.mg,1,10,1,r1(S.mg/10)+"g","조금","많이"))+`<p>${r1(S.mg/10)}g이 닿으면 피부 10g이 <b>${r1(S.mg*6.46)}도</b> 올라요. 100도 물은 ${r1(S.mg*.78)}도예요. ${OP[S.op][1]}</p>`,
       legend:"피부 10g의 비열을 3.5kJ/kg로 보고 계산했어요.",
       scene:S=>{ const bad=S.op!==1, per=part("person","me",190,0,{w:44,d:44,h:96,m:bad?"bad":"acc"}), A=[[[-100,0,150],[150,0,150]],[[-100,0,150],[-100,-130,150]],[[-100,0,150],[130,0,150]]][S.op]; return {B:[stove("st",-100,0,.6),pot("po",-100,0,20,{lv:.15,bub:4,bs:3}),steamer("sm",-100,0,ZP+68,1,{lid:0,steam:5}),per],W:[{p:A,tone:bad?"bad":"mute",arrow:1,over:1}],L:[under(per,bad?"데일 수 있어요":"안전해요",{tone:bad?"bad":"sun"}),{id:"an",x:-100,y:0,z:ZP+160,dy:-30,text:OP[S.op][0],tone:"mute"}],V:[[-100,0,200],[190,0,110]]}; }}
    ]};
})();

/* ═════════ 오븐 속 열 ═════════ */
const OVEN=(()=>{
  // 앞이 뚫린 오븐: 바닥, 왼쪽 벽, 뒤쪽 벽, 위아래 열선(heat 0~1), 선반
  const shell=(top,bot,racks=[60],fan=0)=>[{id:"of",x:-150,y:-95,z:0,w:300,d:190,h:10,tone:"dark"},{id:"ol",x:-162,y:-107,z:0,w:12,d:202,h:175,tone:"dark"},{id:"ok",x:-150,y:-107,z:0,w:312,d:12,h:175,tone:"dark"},
    ...[-62,22].map((y,i)=>({id:"et"+i,x:-120,y,z:150,w:240,d:10,h:4+8*top,tone:top>0?"bad":"dark"})),...[-62,22].map((y,i)=>({id:"eb"+i,x:-120,y,z:12,w:240,d:10,h:4+8*bot,tone:bot>0?"bad":"dark"})),
    ...racks.map((z,i)=>({id:"rk"+i,x:-140,y:-85,z,w:280,d:170,h:3,tone:"ghost"})),...(fan?[{id:"fn",x:-40,y:-95,z:62,w:80,d:6,h:80,...WHEEL,tone:"acc"}]:[])];
  const cookie=(id,x,y,z,t)=>({id,x:x-20,y:y-20,z,w:40,d:40,h:9,...CYL,tone:t});
  const W4=["창백해요","황금색이에요","짙은 갈색이에요","타요"], T4=["","sun","dark","bad"], vd=F=>F<.4?0:F<1.5?1:F<2.5?2:3, bf=T=>2**((T-175)/15);
  const WAY=["복사","대류","전도"], WX=["윗열선과 벽이 빛처럼 열을 쏴요. 열선을 마주 보는 윗면이 가장 먼저 갈색이 돼요.","뜨거운 공기가 돌면서 사방에서 열을 줘요. 열풍 기능은 이 길을 빠르게 해요.","팬에 닿은 아랫면은 쇠를 타고 올라온 열로 익어요. 얇은 팬은 열이 빨리 와요."];
  const KIND=[["작은 오븐(토스터)",1.2,3],["가정용 오븐",2.5,9]], pre=S=>KIND[S.kd][2]*(S.ot-20)/KIND[S.kd][1];
  const FOOD=[["쿠키",1,1],["피자",1,2],["그라탱",2,1]], tt=S=>180+.6*(50-S.rt), tb=S=>180-.6*(50-S.rt);
  const HC=[8,18,30], FAN=["끔","약","강"], hh=S=>HC[S.fn]+12, eq=S=>160+20*(S.fT-160)/hh(S);
  const MODE=["아래만","위아래 모두","위만"], VO=[[22,4,-18],[8,-6,8],[-18,4,22]], CO=[-10,0,10];
  const gt=(S,r,c)=>180+(VO[S.md][r]+CO[c])*(S.fa?.35:1);
  const cv=S=>[160,180,200][S.rT];
  const pq=S=>(.1+.8*S.sh/100)*1.02+.5, pd=q=>q<.75?0:q<1.25?1:2;
  return {id:"oven",title:"오븐 속 열",sub:"오븐 안에서 열은 어디서 오고, 어디가 더 뜨거울까요?",legend:SIM,key:"오븐 예열 복사 대류 전도 열풍 윗불 아랫불 팬 색깔",
    init:()=>({step:0,way:0,kd:1,ot:200,fT:200,rt:50,fo:0,fn:2,md:1,fa:0,rT:1,rm:40,mT:160,sh:50}),enter:()=>{},acts:{},
    goals:[["오븐 속 열이 오는 세 길",0],["예열이 필요한 까닭",1],["위아래 불을 나누는 법",2],["열풍이 하는 일",3],["뜨거운 자리와 차가운 자리",4],["온도와 시간 바꿔 계산하기",5],["팬 색깔이 바꾸는 것",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["열의 길",WAY[S.way],1]];
      if(s===1) return [["오븐 온도",S.ot+"도",1],["예열 시간",mins(pre(S)),1]];
      if(s===2){ const a=bf(tt(S)), b=bf(tb(S)); return [["윗면",W4[vd(a)].replace("이에요",""),1],["아랫면",W4[vd(b)].replace("이에요",""),1]]; }
      if(s===3) return [["겉이 받는 열",r1(hh(S)*(S.fT-160)/1000)+"kW/㎡",1],["같은 속도 온도",Math.round(eq(S))+"도",1]];
      if(s===4){ const v=seq(9,i=>gt(S,Math.floor(i/3),i%3)); return [["가장 뜨거운 자리",Math.round(Math.max(...v))+"도",1],["가장 찬 자리",Math.round(Math.min(...v))+"도",1]]; }
      if(s===5) return [["레시피",cv(S)+"도 "+S.rm+"분",0],["내 오븐",S.mT+"도 "+Math.round(S.rm*(cv(S)-100)/(S.mT-100))+"분",1]];
      return [["팬이 받는 열",r1(pq(S))+"kW/㎡",1],["바닥",W4[pd(pq(S))].replace("이에요",""),1]]; },
    steps:[
      {n:"세 가지 길",k:"직접 해보기",h:"오븐 속 열이 오는 세 길",
       b:`<p>오븐 속에서도 열은 세 길로 와요. 열선과 벽이 쏘는 <b>복사</b>, 뜨거운 공기가 도는 <b>대류</b>, 팬을 타고 오는 <b>전도</b>예요.</p>`,
       c:S=>ctl(picks("열의 길","way",WAY,S.way))+`<p>${WX[S.way]}</p>`,
       scene:S=>{ const w=S.way, A=[[-60,0,60].map(x=>({p:[[x,-52,146],[x,-14,102]],tone:"bad",arrow:1,over:1})),[{p:[[-112,-10,40],[-112,-10,128],[112,-10,128],[112,-10,40]],tone:"acc",arrow:1,over:1}],[-50,0,50].map(x=>({p:[[x,-20,44],[x,-20,68]],tone:"sun",arrow:1,over:1}))][w];
         return {B:[...shell(1,1,[40]),{id:"tr",x:-70,y:-45,z:40,w:140,d:90,h:6,tone:w===2?"sun":"dark"},{id:"fd",x:-40,y:-25,z:46,w:80,d:50,h:30,tone:"sun",face:"빵",fs:18}],W:A,L:[{id:"nm",x:0,y:-10,z:176,dy:-30,text:["복사: 빛처럼 쏴요","대류: 공기가 돌아요","전도: 팬에서 올라와요"][w],tone:"sun"}],V:[[-160,-107,0],[160,100,200]]}; }},
      {n:"예열",k:"직접 해보기",h:"예열이 필요한 까닭",
       b:`<p>오븐은 공기만 데우는 게 아니라 <b>벽과 선반</b>도 데워요. 이 쇠붙이들이 목표 온도가 될 때까지 열이 들어가야 해요.</p>`,
       c:S=>ctl(picks("오븐","kd",KIND.map(k=>k[0]),S.kd)+range("목표 온도","ot",S.ot,150,250,10,S.ot+"도","낮게","높게"))+`<p>${KIND[S.kd][2]}kJ/도의 쇠붙이를 20도에서 ${S.ot}도로 올리려면 <b>${num(KIND[S.kd][2]*(S.ot-20))}kJ</b>이 필요해요. ${KIND[S.kd][1]}kW 열선이면 <b>${mins(pre(S))}</b> 걸려요.</p>`,
       r:`예열이 덜 되면 처음 몇 분은 겉이 덜 익어요. 신호음을 기다려요.`,legend:"오븐 속 쇠붙이의 열용량과 열선 세기는 예시 값이에요. 새는 열은 빼고 계산했어요.",
       scene:S=>{ const t=pre(S)/60, th=bar("th",250,-90,10+S.ot*.55,"bad"), ck=part("clock","ck",250,70,{t:Math.min(1,t/20)}); return {B:[...shell(1,1,[60]),th,ck],L:[above(th,S.ot+"도"),above(ck,mins(pre(S)),{tone:"sun"}),under(th,"목표 온도")],V:[[-160,-107,0],[290,100,200]]}; }},
      {n:"위아래 불",k:"직접 해보기",h:"위아래 불 나누기",
       b:`<p>오븐은 위와 아래에 열선이 있어요. 어느 쪽 열이 센지에 따라 <b>윗면과 아랫면의 색</b>이 달라져요. 목표에 맞춰 보세요.</p>`,
       c:S=>{ const F=FOOD[S.fo], a=vd(bf(tt(S))), b=vd(bf(tb(S))), ok=a===F[1]&&b===F[2]; return ctl(picks("무엇을 구울까요?","fo",FOOD.map(f=>f[0]),S.fo)+range("윗불의 몫","rt",S.rt,0,100,10,S.rt+"%","아랫불만","윗불만"))+`<p>목표는 윗면 <b>${W4[F[1]].replace("이에요","")}</b>, 아랫면 <b>${W4[F[2]].replace("이에요","")}</b>이에요. 지금은 윗면 ${W4[a]} 아랫면 ${W4[b]} ${ok?"딱 맞아요!":""}</p>`; },
       legend:"설정 180도에서 15분 구운 값을 예시 모형으로 계산했어요. 흰색 창백 · 노랑 황금 · 검정 짙은 갈색 · 빨강 탔어요.",
       scene:S=>{ const a=vd(bf(tt(S))), b=vd(bf(tb(S))); return {B:[...shell(S.rt/100,1-S.rt/100,[48]),{id:"fb",x:-60,y:-40,z:52,w:120,d:80,h:14,tone:T4[b]},{id:"ft",x:-60,y:-40,z:66,w:120,d:80,h:14,tone:T4[a]}],L:[{id:"la",x:0,y:0,z:80,dy:-44,text:"윗면 "+W4[a].replace("이에요",""),tone:"sun"},{id:"lb",x:0,y:40,z:52,dy:30,text:"아랫면 "+W4[b].replace("이에요",""),tone:"mute"}],V:[[-160,-107,0],[160,100,200]]}; }},
      {n:"열풍",k:"직접 해보기",h:"열풍 기능이 하는 일",
       b:`<p>열풍은 팬으로 공기를 돌려요. 겉에 닿는 열이 늘어서 같은 온도에서도 더 빨리 익어요. 그래서 설정을 낮춰도 돼요.</p>`,
       c:S=>ctl(picks("열풍","fn",FAN,S.fn)+range("설정 온도","fT",S.fT,170,230,10,S.fT+"도","낮게","높게"))+`<p>겉에 닿는 열은 열풍을 끈 때의 <b>${r1(hh(S)/20)}배</b>예요. ${S.fn?`같은 속도로 익히려면 설정을 약 <b>${Math.round(eq(S))}도</b>로 낮춰요.`:"열풍을 끄면 설정한 대로 익어요."}</p>`,
       r:`오븐 설명서는 열풍을 켜면 10~25도 낮추라고 해요. 겉이 마르기 쉬우니 시간도 살펴봐요.`,legend:"겉이 160도일 때 공기와 벽에서 받는 열을 계산했어요. 바람 세기별 값은 어림한 값이에요.",
       scene:S=>{ const o=S.fT, a=bar("a",230,-70,10+o*.55,"bad"), b=bar("b",360,-70,10+eq(S)*.55,"sun"), n=[0,2,4][S.fn]; return {B:[...shell(1,1,[60],S.fn),{id:"fd",x:-40,y:-25,z:66,w:80,d:50,h:30,tone:"sun",face:"빵",fs:18},a,b],W:seq(n,i=>({p:[[-110+i*55,-70,60],[-110+i*55,-70,120],[-70+i*55,-70,130]],tone:"acc",arrow:1,over:1})),L:[above(a,o+"도",{tone:"mute"}),above(b,Math.round(eq(S))+"도"),under(a,"설정"),under(b,"같은 속도")],V:[[-160,-107,0],[390,100,200]]}; }},
      {n:"자리 차이",k:"직접 해보기",h:"뜨거운 자리와 차가운 자리",
       b:`<p>오븐 안 온도는 어디나 같지 않아요. 열선에 가까운 칸과 문 쪽이 달라서 쿠키가 <b>고르게 안 익기도</b> 해요.</p>`,
       c:S=>{ const v=seq(9,i=>gt(S,Math.floor(i/3),i%3)), hi=Math.max(...v), lo=Math.min(...v); return ctl(picks("열선","md",MODE,S.md)+picks("열풍","fa",["끔","켬"],S.fa))+`<p>가장 뜨거운 자리는 ${Math.round(hi)}도, 가장 찬 자리는 ${Math.round(lo)}도로 <b>${Math.round(hi-lo)}도</b> 차이가 나요. ${S.fa?"바람이 공기를 섞어서 차이가 줄어요.":"쿠키를 굽다 중간에 팬을 돌려 주면 고르게 익어요."}</p>`; },
       legend:"설정 180도일 때의 예시 값이에요. 흰색 찬 자리 · 노랑 알맞은 자리 · 빨강 뜨거운 자리.",
       scene:S=>{ const rk=[34,84,134], B=[...shell(S.md>=1?1:0,S.md<=1?1:0,rk,S.fa)]; for(let r=0;r<3;r++) for(let c=0;c<3;c++){ const T=gt(S,r,c), d=T-180; B.push(cookie("ck"+r+c,0,[52,0,-52][c],rk[r]+3,d>8?"bad":d<-8?"":"sun")); } return {B,L:[{id:"nm",x:0,y:0,z:176,dy:-30,text:"열선: "+MODE[S.md],tone:"sun"}],V:[[-160,-107,0],[160,100,200]]}; }},
      {n:"시간 환산",k:"직접 해보기",h:"온도와 시간 바꿔 계산하기",
       b:`<p>내 오븐 온도가 레시피와 다르면 시간을 바꿔요. 음식 속은 100도를 못 넘으니, 오븐이 <b>100도보다 얼마나 뜨거운지</b>에 비례해서 계산해요.</p>`,
       c:S=>{ const T1=cv(S), t2=S.rm*(T1-100)/(S.mT-100); return ctl(picks("레시피 온도","rT",["160도","180도","200도"],S.rT)+range("레시피 시간","rm",S.rm,10,60,5,S.rm+"분","짧게","길게")+range("내 오븐 온도","mT",S.mT,140,230,10,S.mT+"도","낮게","높게"))+`<p>${S.rm}분 × ${T1-100} ÷ ${S.mT-100} = 약 <b>${Math.round(t2)}분</b>이에요. ${Math.abs(S.mT-T1)>30?"온도가 많이 다르면 겉 색이 달라져요. 중간에 살펴봐요.":"겉 색을 보며 마무리해요."}</p>`; },
       legend:"속이 100도 아래라서 100도와의 차이에 비례한다고 정한 어림셈이에요.",
       scene:S=>{ const T1=cv(S), t2=S.rm*(T1-100)/(S.mT-100), c1=part("clock","c1",-270,0,{t:S.rm/60}), b1=bar("b1",-140,0,10+T1*.55,"bad"), c2=part("clock","c2",20,0,{t:Math.min(1,t2/60)}), b2=bar("b2",150,0,10+S.mT*.55,"sun"); return {B:[c1,b1,c2,b2],L:[above(c1,"레시피 "+S.rm+"분",{tone:"mute"}),under(b1,T1+"도",{tone:"mute"}),above(c2,"내 오븐 "+Math.round(t2)+"분",{tone:"sun"}),under(b2,S.mT+"도")],V:[[-270,0,160],[150,0,170]]}; }},
      {n:"팬 색깔",k:"직접 해보기",h:"팬 색깔이 바꾸는 것",
       b:`<p>검은 팬은 복사 열을 잘 받고, 은색 팬은 반사해요. 같은 오븐에서도 <b>팬 색</b>에 따라 쿠키 바닥이 다르게 구워져요.</p>`,
       c:S=>ctl(range("팬 색","sh",S.sh,0,100,10,S.sh<35?"은색":S.sh>65?"검정":"중간","은색","검정"))+`<p>팬이 받는 열은 <b>${r1(pq(S))}kW/㎡</b>이에요. 바닥은 <b>${W4[pd(pq(S))]}</b> ${pd(pq(S))===0?"은색 팬은 천천히 구워져요.":pd(pq(S))===2?"검은 팬은 바닥이 빨리 짙어져요. 온도를 낮추거나 시간을 줄여요.":""}</p>`,
       r:`유리 그릇은 열이 천천히 들어오고 오래 남아서 겉이 먼저 익을 수 있어요. 레시피 팬 종류를 확인해요.`,legend:"벽 200도, 팬 150도일 때 복사와 대류로 받는 열을 계산했어요. 팬 색별 흡수율은 대략의 값이에요.",
       scene:S=>{ const q=pq(S), k=pd(q), dk=S.sh>50, th=bar("th",250,-80,10+q*100,"bad"); return {B:[...shell(1,1,[56]),{id:"pn",x:-80,y:-55,z:56,w:160,d:110,h:7,tone:dk?"dark":""},cookie("c1",-35,-25,63,"sun"),cookie("c2",35,-25,63,"sun"),cookie("c3",0,20,63,"sun"),th,{id:"bt",x:215,y:50,z:0,w:70,d:70,h:12,...CYL,tone:T4[k]}],L:[above(th,r1(q)+"kW/㎡"),under({id:"bt",x:215,y:50,z:0,w:70,d:70,h:12},"쿠키 바닥",{tone:"sun"})],V:[[-160,-107,0],[290,100,200]]}; }}
    ]};
})();

/* ═════════ 낮은 온도로 천천히 ═════════ */
const SOUS=(()=>{
  const lg=(T,c,w)=>1/(1+Math.exp(-(T-c)/w));
  const PR=[["굵은 줄",55,2.5],["그물",62,2.5],["가는 줄",72,3]];
  const tn=T=>T>=68?"":T>=52?"sun":"bad";
  const PX=T=>T<45?"아직 날고기에 가까워요.":T<52?"단백질이 풀리기 전이에요. 속이 붉고 말랑해요.":T<58?"굵은 줄이 굳기 시작해요. 분홍빛이고 즙이 많아요.":T<65?"그물이 오그라들며 즙이 조금씩 빠져요.":T<75?"가는 줄까지 굳어서 점점 퍽퍽해져요.":"거의 모든 단백질이 굳어 바싹해요.";
  const DOK=T=>T<53?"레어":T<58?"미디엄 레어":T<63?"미디엄":T<68?"미디엄 웰":"웰던";
  const hold=T=>6.5*5*10**((60-T)/6), HT=seq(10,i=>52+i*2);
  const MED=[["오븐 공기",10],["그냥 물",300],["저어 주는 물",2000]];
  const ts=(sl,m)=>sl[Math.min(sl.length-1,m)][10];
  const lim=t=>isFinite(t)?mins(t):"4시간 넘게";
  const band=s=>2*Math.sqrt(1.3e-7*s)*1000, bf=(s,w)=>Math.max(0,s-(w?25:5))/40, W4=["아직 갈색이 안 나요","황금색이에요","짙은 갈색이에요","타요"], T4=["","sun","dark","bad"], vd=F=>F<.4?0:F<1.5?1:F<2.5?2:3;
  const CM=[["얼음물",500,0],["냉장고",10,4],["실온",8,20]];
  const cool=S=>{ const m=CM[S.cm], sl=slab(m[1],S.th7*10,57,m[2],480), i=sl.findIndex(p=>p[10]<=5); return {sl,t:i<0?Infinity:i*60}; };
  const slices=(p,tot,w)=>seq(9,i=>({id:"sl"+i,x:-tot/2+i*w,y:-55,z:0,w:w-1,d:110,h:50,tone:tn(cut(p,i))+" thin",delay:i*15}));
  return {id:"sousvide",title:"낮은 온도로 천천히",sub:"물 온도를 정확히 맞춰 속까지 같은 온도로 익혀요.",legend:SIM,key:"저온조리 수비드 단백질 변성 중심 온도 안전 시간표 겉 굽기 식혀 보관",
    init:()=>({step:0,pt:55,th:3,tt:60,bt:57,t3:60,ht:60,sm:30,ss:60,wet:0,cm:0,th7:3}),enter:()=>{},acts:{},
    goals:[["단백질이 굳는 온도",0],["속까지 닿는 시간 계산",1],["온도가 다르면 달라지는 것",2],["안전한 온도와 시간",3],["물속에서 데우는 까닭",4],["마지막에 겉만 굽기",5],["식혀서 보관하기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return PR.map(([n,c,w])=>[n,Math.round(lg(S.pt,c,w)*100)+"%",1]);
      if(s===1){ const sl=slab(500,S.th*10,5,57,240); return [["가운데",Math.round(ts(sl,S.tt))+"도",1],["56도까지",lim(reach(sl,v=>v>=56)),1]]; }
      if(s===2){ const sl=slab(500,30,5,S.bt,240); return [["물 온도",S.bt+"도",1],["가운데",Math.round(ts(sl,S.t3))+"도",1],["굽기","대략 "+DOK(S.bt),1]]; }
      if(s===3) return [["물 온도",S.ht+"도",1],["유지 시간",mins(hold(S.ht)*60),1],["위험 구간","대략 5~60도",0]];
      if(s===4) return MED.map((m,i)=>[m[0],lim(reach(slab(m[1],25,5,57,240),v=>v>=56)),i===2?1:0]);
      if(s===5) return [["회색 띠",r1(band(S.ss))+"mm",1],["겉 색",W4[vd(bf(S.ss,S.wet))].replace("이에요",""),1]];
      const c=cool(S); return [["식히는 법",CM[S.cm][0],1],["5도까지",isFinite(c.t)?mins(c.t):"8시간 넘게",1]]; },
    steps:[
      {n:"굳는 온도",k:"직접 해보기",h:"단백질이 굳는 온도",
       b:`<p>고기의 단백질은 온도마다 <b>차례로</b> 굳어요. 굵은 줄이 먼저, 그물이 오그라들고, 가는 줄이 마지막이에요. 어디까지 익힐지는 온도로 정해요.</p>`,
       c:S=>ctl(range("고기 속 온도","pt",S.pt,40,85,1,S.pt+"도","날것","바싹"))+`<p>${PX(S.pt)}</p>`,
       r:`굳는 온도는 고기 종류에 따라 조금씩 달라요. 그림은 대략 어디쯤인지 보여 주는 거예요.`,legend:"굳는 온도는 대략의 값이에요. 빨강 날것 · 노랑 촉촉함 · 흰색 바싹함.",
       scene:S=>{ const B=PR.map(([n,c,w],i)=>bar("p"+i,-20+i*130,0,6+lg(S.pt,c,w)*140,"sun")), st={id:"st",x:-330,y:-55,z:0,w:200,d:110,h:44,tone:tn(S.pt)}; return {B:[st,...B],L:[above(st,S.pt+"도",{tone:"sun"}),...B.map((b,i)=>above(b,Math.round(lg(S.pt,PR[i][1],PR[i][2])*100)+"%",{tone:"mute"})),...B.map((b,i)=>under(b,PR[i][0]))],V:[[-330,0,60],[240,0,170]]}; }},
      {n:"속까지",k:"직접 해보기",h:"중심까지 닿는 시간 계산",
       b:`<p>57도 물에 5도 고기를 넣었어요. 열은 겉에서 가운데로 천천히 가요. 두께가 2배면 시간은 약 <b>4배</b>가 돼요.</p>`,
       c:S=>{ const sl=slab(500,S.th*10,5,57,240), r=reach(sl,v=>v>=56); return ctl(range("두께","th",S.th,1,6,.5,S.th+"cm","얇게","두껍게")+range("지난 시간","tt",S.tt,0,180,5,mins(S.tt*60),"방금","3시간"))+`<p>${mins(S.tt*60)} 뒤 가운데는 <b>${Math.round(ts(sl,S.tt))}도</b>예요. 56도에 닿으려면 <b>${lim(r)}</b> 걸려요.</p>`; },
       legend:"겉에서 가운데로 열이 퍼지는 계산이에요. 빨강 날것 · 노랑 촉촉함 · 흰색 바싹함.",
       scene:S=>{ const sl=slab(500,S.th*10,5,57,240), p=sl[Math.min(240,S.tt)], w=8+S.th*5, tot=w*9, B=slices(p,tot,w); return {B:[part("pad","pd",0,0,{w:tot+60,d:150,h:5,z:-5}),...B],L:[above(B[4],"가운데 "+Math.round(p[10])+"도",{tone:"sun"}),under(B[0],"겉 "+Math.round(p[0])+"도",{tone:"mute"}),{id:"th",x:0,y:55,z:0,dy:50,text:"두께 "+S.th+"cm, 물 57도",tone:"mute"}],V:[[-160,-90,0],[160,90,90]]}; }},
      {n:"온도 차이",k:"직접 해보기",h:"같은 시간, 다른 물 온도",
       b:`<p>물 온도가 같으면 오래 둬도 속 온도는 <b>그 온도를 넘지 않아요</b>. 팬에 굽는 것과 달라요. 대신 어느 온도에서 멈출지가 결과를 정해요.</p>`,
       c:S=>{ const sl=slab(500,30,5,S.bt,240); return ctl(range("물 온도","bt",S.bt,50,70,1,S.bt+"도","낮게","높게")+range("지난 시간","t3",S.t3,0,240,20,mins(S.t3*60),"방금","4시간"))+`<p>물이 ${S.bt}도면 속도 ${S.bt}도에서 멈춰요. 대략 <b>${DOK(S.bt)}</b>예요. ${mins(S.t3*60)} 뒤 3cm 고기의 가운데는 ${Math.round(ts(sl,S.t3))}도예요.</p>`; },
       r:`온도가 같아도 몇 시간씩 두면 질감이 바뀌어요. 부드럽게 만들려는 질긴 부위는 일부러 오래 둬요.`,legend:"3cm 고기를 5도에서 시작한 계산이에요. 굽기 이름은 대략의 값이에요.",
       scene:S=>{ const sl=slab(500,30,5,S.bt,240), c=ts(sl,S.t3), cur=Math.round(S.t3/20), v=seq(13,i=>ts(sl,i*20)), B=v.map((x,i)=>bar("c"+i,-110+i*30,0,6+x*1.6,i===cur?"sun":"acc",{w:22,d:50})); return {B:[pot("po",-255,0,22,{lv:.7}),{id:"mt",x:-285,y:-20,z:ZP+22,w:60,d:40,h:18,tone:tn(c)},...B],L:[above(B[cur],Math.round(c)+"도",{tone:"sun"}),{id:"nm",x:-255,y:0,z:ZP+90,dy:-30,text:"물 "+S.bt+"도",tone:"mute"}],V:[[-255,0,150],[250,0,170]]}; }},
      {n:"안전 시간",k:"직접 해보기",h:"안전한 온도와 시간표",
       b:`<p>낮은 온도에서는 세균이 줄어드는 데 시간이 걸려요. 온도가 낮을수록 <b>더 오래</b> 유지해야 해요. 대략 5~60도 사이에서 오래 머물면 세균이 늘어요.</p>`,
       c:S=>ctl(range("물 온도","ht",S.ht,52,70,2,S.ht+"도","낮게","높게"))+`<p>${S.ht}도를 유지하면 세균을 크게 줄이는 데 약 <b>${mins(hold(S.ht)*60)}</b>이 걸려요(예시 모형). 온도가 5도 낮으면 시간은 약 7배가 돼요.</p>`,
       r:`집에서는 식품 기관이 낸 시간표와 온도계를 따라요. 고기 종류와 두께마다 달라요.`,legend:"시간은 예시 모형이에요. 실제 안전 시간표를 대신하지 않아요. 막대 높이는 시간을 로그로 그렸어요.",
       scene:S=>{ const B=HT.map((T,i)=>bar("h"+i,-190+i*44,0,14+34*Math.log10(1+hold(T)),T===S.ht?"sun":"acc",{w:34,d:50})), k=HT.indexOf(S.ht); return {B,L:[above(B[k],mins(hold(S.ht)*60),{tone:"sun"}),under(B[0],HT[0]+"도",{tone:"mute"}),under(B[9],HT[9]+"도",{tone:"mute"})],V:[[-190,0,160],[206,0,60]]}; }},
      {n:"물속",k:"직접 해보기",h:"물속에서 데우는 까닭",
       b:`<p>같은 57도라도 공기보다 <b>물</b>이 열을 훨씬 빨리 건네요. 그래서 물에 넣으면 속까지 훨씬 빨리 닿고, 온도도 정확히 맞출 수 있어요.</p>`,
       c:S=>{ const R=MED.map(m=>slab(m[1],25,5,57,240)); return ctl(range("지난 시간","sm",S.sm,0,120,5,mins(S.sm*60),"방금","2시간"))+`<p>${mins(S.sm*60)} 뒤 가운데는 공기 <b>${Math.round(ts(R[0],S.sm))}도</b>, 물 <b>${Math.round(ts(R[1],S.sm))}도</b>, 저어 주는 물 <b>${Math.round(ts(R[2],S.sm))}도</b>예요.</p>`; },
       r:`순환기로 물을 계속 저어 주면 열이 더 빨리 건너와요. 그래서 전용 기구는 물을 돌려요.`,legend:"2.5cm 고기를 57도 매질에 넣었어요. 열이 건너오는 정도는 대략의 값이에요.",
       scene:S=>{ const R=MED.map(m=>slab(m[1],25,5,57,240)), B=R.map((sl,i)=>bar("m"+i,-210+i*210,0,6+ts(sl,S.sm)*1.7,ts(sl,S.sm)>=56?"sun":"acc",{w:60,d:60})); return {B,L:[...B.map((b,i)=>above(b,Math.round(ts(R[i],S.sm))+"도",{tone:i===2?"":"mute"})),...B.map((b,i)=>under(b,MED[i][0]))],V:[[-210,0,170],[210,0,60]]}; }},
      {n:"겉 굽기",k:"직접 해보기",h:"마지막에 겉만 굽기",
       b:`<p>낮은 온도로 익힌 고기는 겉이 회색이에요. 마지막에 아주 뜨거운 팬에서 <b>짧게</b> 구워 갈색을 입혀요. 길게 구우면 속이 더 익어요.</p>`,
       c:S=>{ const F=bf(S.ss,S.wet); return ctl(range("한 면 굽는 시간","ss",S.ss,10,120,10,S.ss+"초","짧게","길게")+picks("겉의 물기","wet",["닦음","젖음"],S.wet))+`<p>${S.ss}초 구우면 열이 약 <b>${r1(band(S.ss))}mm</b> 깊이까지 들어가 회색 띠가 생겨요. 겉은 <b>${W4[vd(F)]}</b> ${S.wet?"물기가 있으면 마를 때까지 갈색이 늦어요.":"물기를 닦아서 갈색이 빨리 나요."}</p>`; },
       legend:"열이 들어가는 깊이는 열이 퍼지는 식으로 어림했어요. 겉 색은 예시예요.",
       scene:S=>{ const F=bf(S.ss,S.wet), bd=Math.min(40,band(S.ss)*4), cr=6, core=Math.max(6,120-2*(cr+bd)); return {B:[{id:"pn",x:-130,y:-85,z:0,w:260,d:170,h:10,tone:"dark"},{id:"c0",x:-100,y:-60,z:10,w:200,d:120,h:cr,tone:T4[vd(F)]},{id:"g0",x:-100,y:-60,z:10+cr,w:200,d:120,h:bd,tone:""},{id:"co",x:-100,y:-60,z:10+cr+bd,w:200,d:120,h:core,tone:"sun"},{id:"g1",x:-100,y:-60,z:10+cr+bd+core,w:200,d:120,h:bd,tone:""},{id:"c1",x:-100,y:-60,z:10+cr+bd*2+core,w:200,d:120,h:cr,tone:T4[vd(F)]}],L:[{id:"a",x:150,y:0,z:10+cr+bd*2+core,dy:-10,text:"겉 "+W4[vd(F)].replace("이에요",""),tone:"sun"},{id:"b",x:150,y:0,z:10+cr+bd/2,dy:-10,text:"회색 띠 "+r1(band(S.ss))+"mm",tone:"mute"},{id:"c",x:150,y:0,z:10+cr+bd+core/2,dy:-10,text:"속 57도",tone:"mute"}],V:[[-130,-85,0],[250,85,180]]}; }},
      {n:"식혀 두기",k:"직접 해보기",h:"식혀서 보관하기",
       b:`<p>바로 안 먹을 때는 빨리 식혀야 해요. 대략 5~60도 사이에서 머무는 시간이 길수록 세균이 늘어요. <b>얼음물</b>이 가장 빨라요.</p>`,
       c:S=>{ const c=cool(S); return ctl(picks("식히는 법","cm",CM.map(m=>m[0]),S.cm)+range("두께","th7",S.th7,1,6,.5,S.th7+"cm","얇게","두껍게"))+`<p>57도 고기를 ${CM[S.cm][0]}에서 식히면 가운데가 5도까지 <b>${isFinite(c.t)?mins(c.t):"8시간 넘게"}</b> 걸려요. ${S.cm===2?"실온은 20도 밑으로 못 내려가요.":S.cm===1?"따뜻한 채로 냉장고에 바로 넣으면 냉장고도 데워져요.":"얼음물은 열을 빨리 가져가요."}</p>`; },
       r:`식힌 뒤에는 냉장 또는 냉동으로 옮기고 날짜를 적어 둬요. 다시 데울 때는 속까지 충분히 데워요.`,legend:"가운데 온도가 57도에서 5도가 될 때까지 계산했어요. 열이 건너오는 정도는 대략의 값이에요.",
       scene:S=>{ const c=cool(S), v=seq(13,i=>ts(c.sl,i*10)), B=v.map((x,i)=>bar("c"+i,-70+i*28,0,6+x*1.6,x>=60?"bad":x>5?"sun":"acc",{w:20,d:50})); return {B:[...(S.cm?[part("pad","pd",-250,0,{w:130,d:100,h:6})]:[pot("po",-250,0,22,{lv:.7,lc:"#cfe8f7"})]),{id:"mt",x:-280,y:-20,z:S.cm?6:ZP+22,w:60,d:40,h:18,tone:"sun"},...B],L:[under(B[0],"0분",{tone:"mute"}),under(B[12],"2시간",{tone:"mute"}),{id:"nm",x:-250,y:0,z:S.cm?30:ZP+90,dy:-30,text:CM[S.cm][0],tone:"sun"}],V:[[-250,0,150],[250,0,170]]}; }}
    ]};
})();

return [BOIL,FRY,STEAM,OVEN,SOUS];
})();

/* ═════════ 기존 레슨 "열이 전해지는 길"에 두 단계를 더해요 ═════════ */
{
  const KO=1.5, KL=.8;   // 냄비가 공기로 내보내는 열(W/도): 뚜껑을 열었을 때와 덮었을 때
  const mm=s=>{ if(!isFinite(s)) return "2시간 넘게"; s=Math.round(s); const m=Math.floor(s/60), r=s%60; return s<60?s+"초":m+"분"+(r&&m<10?" "+r+"초":""); };
  // 물 1kg(1L)을 20도에서 데울 때: 끓기까지 걸리는 시간과 10분 뒤 온도
  const up=memo((fp,lid)=>{ const P=3000*fp/100*.5, k=lid?KL:KO; let T=20, t10=null;
    for(let t=0;t<=7200;t+=5){ if(t===600) t10=T; if(T>=100) return {tb:t,t10:t10??100}; T+=(P-k*(T-20))*5/4200; }
    return {tb:Infinity,t10:t10??T}; });
  const tau=lid=>4200/(lid?KL:KO), cool=(t,lid)=>20+80*Math.exp(-t*60/tau(lid));
  const hpot=(id,cx,cy,D,o)=>{ const s=Math.round(D*6.2); return part("cook1Pot",id,cx,cy,{w:s,d:s,h:Math.round(s*.55),z:38,...o}); };
  const hbar=(id,x,y,h,m,o={})=>part("bar",id,x,y,{w:44,d:44,h:Math.max(4,h),m,grow:1,...o});
  more(KEEP["heat"],{init:{fp:60,lid:0,cm:30},goals:[["불 세기와 뚜껑이 끓는 시간에 미치는 영향",0],["식는 속도를 계산하기",1]],steps:[
    {n:"불과 뚜껑",k:"직접 해보기",h:"약한 불은 열이 새서 늦어요",legend:"물 1L를 20도에서 데워요. 가스불 3kW의 절반이 물에 들어가고, 냄비에서 공기로 새는 열을 함께 계산했어요.",
     b:`<p>물 1kg을 데울 때, 약한 불은 데운 열이 공기로 <b>새는 몫</b>이 커요. 뚜껑을 덮으면 새는 열이 줄어서 더 빨리 끓어요.</p>`,
     c:S=>{ const a=up(S.fp,S.lid), o=up(S.fp,1-S.lid); return ctl(range("불 세기","fp",S.fp,20,100,10,S.fp+"%","약한 불","센 불")+picks("뚜껑","lid",["열기","덮기"],S.lid))+`<p>끓기까지 <b>${mm(a.tb)}</b>이 걸려요. 10분 뒤 물은 ${Math.round(a.t10)}도예요. 뚜껑을 ${S.lid?"열면":"덮으면"} ${mm(o.tb)}이에요.</p>`; },
     r:`불을 끄고 뚜껑을 덮어 두면 남은 열로 계속 익어요. 뚜껑은 새는 열을 막는 담요예요.`,
     hud:S=>{ const a=up(S.fp,S.lid); return [["끓기까지",mm(a.tb),1],["10분 뒤 물",Math.round(a.t10)+"도",0]]; },
     scene:S=>{ const a=up(S.fp,0), b=up(S.fp,1), h=t=>6+Math.min(t,3600)/3600*150, o=hbar("o",70,0,h(a.tb),S.lid?"steel":"sun"), l=hbar("l",200,0,h(b.tb),S.lid?"sun":"steel"); return {B:[part("cook1Fire","st",-190,0,{w:140,d:140,fire:S.fp/100}),hpot("po",-190,0,20,{lv:.55,lid:S.lid,steam:S.lid?0:Math.round(S.fp/40)}),o,l],L:[above(o,"열기 "+mm(a.tb),{tone:S.lid?"mute":""}),above(l,"덮기 "+mm(b.tb),{tone:S.lid?"":"mute"}),under(l,"끓는 데 걸린 시간",{tone:"mute",dy:72})],V:[[-190,0,170],[200,0,170]]}; }},
    {n:"식는 속도",k:"직접 해보기",h:"불을 끈 뒤 식는 속도 계산",legend:"방 온도 20도, 물 1L를 100도에서 시작해요. 식는 속도는 주변과의 온도 차이에 비례한다고 계산했어요.",
     b:`<p>불을 끄면 물은 주변과의 온도 차이에 비례해서 식어요. 처음엔 빨리, 나중엔 천천히 식어요. 이걸 <b>뉴턴의 냉각 법칙</b>이라고 해요.</p>`,
     c:S=>{ const T=cool(S.cm,S.lid), t60=tau(S.lid)*Math.LN2; return ctl(picks("뚜껑","lid",["열기","덮기"],S.lid)+range("식은 시간","cm",S.cm,0,120,10,S.cm+"분","방금","2시간"))+`<p>${S.cm}분 뒤 물은 <b>${Math.round(T)}도</b>예요. 60도까지 식는 데 약 <b>${mm(t60)}</b> 걸려요. ${S.lid?"뚜껑이 열이 빠지는 걸 늦춰요.":"뚜껑을 덮고 비교해 보세요."}</p>`; },
     r:`물이 많을수록 같은 시간에 덜 식어요. 큰 냄비의 국이 오래 뜨거운 까닭이에요.`,
     hud:S=>[["지난 시간",S.cm+"분",1],["물 온도",Math.round(cool(S.cm,S.lid))+"도",1],["60도까지",mm(tau(S.lid)*Math.LN2),0]],
     scene:S=>{ const cur=Math.round(S.cm/10), v=seq(13,i=>cool(i*10,S.lid)), B=v.map((T,i)=>hbar("c"+i,-110+i*30,0,6+T*1.3,i===cur?"violet":T>=60?"bad":T>=40?"sun":"acc",{w:22,d:50})); return {B:[part("cook1Fire","st",-255,0,{w:140,d:140,fire:0}),hpot("po",-255,0,18,{lv:.55,lid:S.lid,steam:!S.lid&&v[cur]>80?2:0}),...B],L:[above(B[cur],Math.round(v[cur])+"도",{tone:"sun"}),under(B[0],"0분",{tone:"mute"}),under(B[12],"2시간",{tone:"mute"})],V:[[-255,0,150],[250,0,170]]}; }}
  ]});
}
