/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
const MODEL="단순하게 만든 모델로 실제 계산한 값이에요.", GAP=`<div style="height:10px"></div>`;
const memo=fn=>{ const m=new Map(); return (...a)=>{ const k=a.join(); if(!m.has(k)){ if(m.size>600) m.clear(); m.set(k,fn(...a)); } return m.get(k); }; };
const minSec=s=>{ s=Math.round(s); return s<60?s+"초":Math.floor(s/60)+"분"+(s%60?" "+s%60+"초":""); };

/* 부엌 물건 */
const flame=(id,x,y,s=1)=>prism(id,[[x-9*s,5],[x+9*s,5],[x+12*s,5+10*s],[x+4*s,5+17*s],[x,5+30*s],[x-5*s,5+15*s],[x-12*s,5+10*s]],{y,t:10,tone:"sun thin"});
const burner=(cx,cy,r,s=1,id="fl")=>[{id:id+"b",x:cx-r*.75,y:cy-r*.75,z:0,w:r*1.5,d:r*1.5,h:5,...CYL,tone:"dark"},...(s>0?[-.5,0,.5].map((k,i)=>flame(id+i,cx+k*r,cy+r*.3,s)):[])];
const fryPan=(cx,cy,z,r,{h=14,id="pan",tone="dark"}={})=>[{id,x:cx-r,y:cy-r,z,w:2*r,d:2*r,h,...CYL,tone},{id:id+"h",x:cx-8,y:cy+r-1,z:z+h-9,w:16,d:62,h:8,tone:"dark"}];
// 앞이 뚫린 냄비: 바닥, 왼쪽 벽, 뒤쪽 벽
const potCut=(x,y,z,w,d,h)=>[{id:"pb",x,y,z,w,d,h:8,tone:"dark"},{id:"pl",x:x-8,y:y-8,z,w:8,d:d+8,h,tone:"dark"},{id:"pk",x,y:y-8,z,w,d:8,h,tone:"dark"}];
// 포화 수증기압(kPa)과 끓는점 (앙투안 식)
const satP=T=>10**(8.07131-1730.63/(233.426+T))*.133322, boilAt=p=>1730.63/(8.07131-Math.log10(p/.133322))-233.426;

/* ═════════ 1. 열이 전해지는 길 ═════════ */
const L1=(()=>{
  const METAL=[["구리",1.17e-4,400],["알루미늄",9.7e-5,237],["무쇠",1.5e-5,52],["스테인리스",4e-6,15]];
  // 한쪽 끝을 100도에 댄 10cm 막대의 온도 (열전도 방정식의 해)
  const rodT=(a,x,t)=>{ if(t<=0) return 20; let s=0; for(let n=0;n<60;n++){ const k=(2*n+1)*Math.PI/2; s+=2/k*Math.sin(k*x)*Math.exp(-k*k*a*t/.01); } return 100-80*s; };
  const hot=T=>T>=70?"bad":T>=40?"sun":"";
  // 불 위 빈 팬의 반지름 방향 온도: 옆으로 퍼지는 열 + 받는 열 = 공기로 나가는 열
  const panT=memo((m,mm)=>{ const n=52, R=.13, dr=R/n, k=METAL[m][2]*mm/1000, h=40, rb=.08, q=h*160*(R/rb)**2, di=[],up=[],lo=[],b=[];
    for(let i=0;i<n;i++){ const r=(i+.5)*dr, w=k*i, e=i<n-1?k*(i+1):0; lo[i]=-w; up[i]=-e; di[i]=w+e+h*r*dr; b[i]=(r<rb?q:0)*r*dr+h*20*r*dr; }
    for(let i=1;i<n;i++){ const f=lo[i]/di[i-1]; di[i]-=f*up[i-1]; b[i]-=f*b[i-1]; }
    const T=[]; for(let i=n-1;i>=0;i--) T[i]=(b[i]-up[i]*(T[i+1]||0))/di[i]; return T; });
  const TOOLS=["팬","냄비","오븐","전자레인지"];
  const heatAt=(d,i,j)=>2500*d/(d*d+(i*i+j*j)*16)**1.5;
  const station=()=>[...burner(-190,0,50,.85,"a"),...fryPan(-190,0,36,62,{id:"p1"}),{id:"egg",x:-222,y:-24,z:50,w:64,d:44,h:10},
    ...burner(0,0,50,.85,"b"),{id:"pot",x:-55,y:-55,z:36,w:110,d:110,h:72,...CYL,tone:"acc"},
    {id:"gb",x:130,y:-55,z:0,w:120,d:110,h:10,tone:"dark"},{id:"gl",x:130,y:-55,z:10,w:8,d:110,h:100,tone:"dark"},{id:"gt",x:138,y:-30,z:96,w:112,d:40,h:12,tone:"bad"},{id:"gf",x:160,y:-30,z:10,w:60,d:50,h:16,tone:"sun"}];
  return {id:"heat",title:"열이 전해지는 길",sub:"불의 열이 음식까지 가는 세 가지 길을 따라가요.",legend:MODEL,real:"실제로는",
    init:()=>({step:0,t:40,m:3,mm:2,q:0,w:1000,T:20,d:10,tool:0}), enter:S=>{ S.q=0; S.T=20; },
    acts:{boil:(S,dt)=>{ if(S.T>=100) S.T=20; S.q+=dt*(.5+S.w/700); S.T=Math.min(100,S.T+S.w*.6*dt*24/4186); if(S.T>=100) return false; }},
    goals:[["열이 가는 세 가지 길",0],["금속마다 빠르기가 다른 이유",1],["두꺼운 팬이 좋은 이유",2],["물이 돌며 데워지는 모습",3],["거리와 열의 세기",4]],
    hud:S=>{ const s=S.step;
      if(s===1) return [["지난 시간",S.t+"초",1],["구리 끝",Math.round(rodT(METAL[0][1],1,S.t))+"도",0],["스테인리스 끝",Math.round(rodT(METAL[3][1],1,S.t))+"도",0]];
      if(s===2){ const T=panT(S.m,S.mm); return [["가운데",Math.round(T[0])+"도",1],["가장자리",Math.round(T.at(-1))+"도",1],["차이",Math.round(T[0]-T.at(-1))+"도",1]]; }
      if(s===3) return [["물 온도",Math.round(S.T)+"도",1],["끓기까지",S.T>=100?"끓어요":minSec(4186*(100-S.T)/(S.w*.6)),0]];
      if(s===4) return [["거리",S.d+"cm",1],["바로 아래 세기",(heatAt(S.d,0,0)/heatAt(10,0,0)).toFixed(2)+"배",1]];
      if(s===5) return [["도구",TOOLS[S.tool],1]];
      return [["열의 길","3가지",0]]; },
    steps:[
      {n:"세 가지 길",k:"개념",h:"열은 세 가지 길로 가요",b:`<p><b>전도</b>는 맞닿은 곳으로, <b>대류</b>는 물이나 공기가 돌면서, <b>복사</b>는 빛처럼 날아서 전해져요.</p><p>요리는 이 세 길을 골라 쓰는 일이에요.</p>`,
       scene:()=>({B:station(),L:[{id:"l1",x:-190,y:0,z:60,dy:-42,text:"전도"},{id:"l2",x:0,y:0,z:108,dy:-30,text:"대류"},{id:"l3",x:194,y:-10,z:108,dy:-34,text:"복사"}]})},
      {n:"금속 막대",k:"직접 해보기",h:"금속마다 빠르기가 달라요",b:`<p>막대 네 개의 한쪽 끝을 100도에 대고 있어요. 열이 옆으로 옮겨 가는 게 <b>전도</b>예요.</p>`,
       c:S=>ctl(range("지난 시간","t",S.t,0,180,5,S.t+"초","처음","3분"))+`<p>${S.t<15?"시간을 늘려 보세요.":"구리는 금세 끝까지 뜨거워지는데 스테인리스 끝은 아직 덜 뜨거워요."}</p>`,
       r:`스테인리스 냄비 바닥에 알루미늄이나 구리를 끼워 넣는 이유예요.`,
       scene:S=>{ const B=[{id:"bath",x:-232,y:-118,z:0,w:52,d:236,h:34,tone:"bad",top:"100도",ts:17}];
         METAL.forEach(([n,a],r)=>{ const y=-112+r*60; for(let i=0;i<8;i++) B.push({id:`s${r}_${i}`,x:-180+i*34,y,z:6,w:33,d:40,h:16,tone:hot(rodT(a,(i+.5)/8,S.t))+" thin",delay:i*25});
           B.push({id:"n"+r,x:100,y,z:0,w:136,d:42,h:8,top:`${n} ${Math.round(rodT(a,1,S.t))}도`,ts:16}); }); return {B,L:[]}; }},
      {n:"팬 두께",k:"직접 해보기",h:"두꺼운 팬은 고르게 뜨거워요",b:`<p>불은 가운데만 데워요. 열이 옆으로 잘 퍼져야 가장자리까지 고르게 익어요. 막대가 그 자리의 온도예요.</p>`,
       c:S=>{ const T=panT(S.m,S.mm); return ctl(picks("재료","m",METAL.map(m=>m[0]),S.m)+GAP+range("두께","mm",S.mm,1,8,.5,S.mm+"mm","얇게","두껍게"))+`<p>${T[0]-T.at(-1)>180?"가운데만 타기 쉬운 팬이에요.":T[0]-T.at(-1)<60?"가운데와 가장자리가 비슷해요.":"차이가 줄었지만 아직 가운데가 훨씬 뜨거워요."}</p>`; },
       scene:S=>{ const T=panT(S.m,S.mm), z=38+S.mm*2.4, bs=Array.from({length:11},(_,i)=>{ const v=T[Math.min(51,Math.round(Math.abs(i-5)/5*51))]; return {id:"bar"+i,x:-198+i*36,y:-26,z,w:34,d:52,h:v*.3,tone:v>=240?"bad":v>=150?"sun":"",grow:1,delay:Math.abs(i-5)*40}; });
         return {B:[...burner(0,0,78,.8),{id:"slab",x:-205,y:-36,z:34,w:410,d:72,h:4+S.mm*2.4,tone:"dark"},...bs],L:[above(bs[5],Math.round(T[0])+"도"),above(bs[10],Math.round(T.at(-1))+"도",{tone:"mute"})]}; }},
      {n:"도는 물",k:"직접 해보기",h:"물은 돌면서 데워져요",b:`<p>바닥에서 데워진 물은 가벼워져 올라가고, 식은 물은 내려와요. 이렇게 도는 게 <b>대류</b>예요. 냄비에는 물 1L가 있어요.</p>`,
       c:S=>ctl(range("불 세기","w",S.w,400,2400,100,S.w+"W","약한 불","센 불")+playBtn("boil",S.T>=100?"처음부터 다시":"불 켜기",16))+`<p>${S.T>=100?"끓기 시작했어요. 이제 온도는 100도에서 멈춰요.":"노란 물은 올라가고 다른 물은 내려와요."}</p>`,legend:"열의 60%가 물에 들어간다고 치고 계산했어요.",
       scene:S=>{ const B=[...burner(0,0,100,.5+S.w/3000),...potCut(-132,-50,40,264,100,150)], n=7;
         for(let k=0;k<2;k++) for(let i=0;i<n;i++){ const a=S.q+i/n*2*Math.PI, up=Math.cos(a)>0, sg=k?1:-1; B.push({id:`w${k}${i}`,x:sg*(64-46*Math.cos(a))-13,y:-18,z:104+40*Math.sin(a)-13,w:26,d:22,h:26,...WHEEL,tone:(up?"sun":"acc")+" thin"}); }
         return {B,V:[[0,0,200]],L:[{id:"tp",x:0,y:-50,z:190,dy:-30,text:Math.round(S.T)+"도",tone:S.T>=100?"sun":""}]}; }},
      {n:"날아오는 열",k:"직접 해보기",h:"멀어지면 열이 확 약해져요",b:`<p>숯불과 그릴의 열선은 빛처럼 열을 쏘아요. 이게 <b>복사</b>예요. 막대 높이가 그 자리에 닿는 열이에요.</p>`,
       c:S=>ctl(range("불과 음식 사이","d",S.d,5,30,1,S.d+"cm","가까이","멀리"))+`<p>${S.d<9?"가까우면 바로 아래만 세게 익어요.":S.d>18?"멀면 약하지만 고르게 닿아요.":"거리가 2배가 되면 바로 아래의 열은 4분의 1이 돼요."}</p>`,legend:"불을 작은 점 하나로 보고 계산했어요.",
       scene:S=>{ const z=130+S.d*5, B=[]; for(let j=-2;j<=2;j++) for(let i=-2;i<=2;i++){ const v=heatAt(S.d,i,j); B.push({id:`g${i}_${j}`,x:i*56-26,y:j*56-26,z:0,w:52,d:52,h:4+v*1.15,tone:v>50?"bad":v>16?"sun":"",grow:1}); }
         B.push({id:"coal",x:-26,y:-26,z,w:52,d:52,h:22,...CYL,tone:"bad"});
         return {B,V:[[0,0,305]],W:[[-2,-2],[2,-2],[-2,2],[2,2]].map(([i,j])=>({p:[[0,0,z],[i*56,j*56,8+heatAt(S.d,i,j)]],tone:"mute"})),L:[]}; }},
      {n:"도구 고르기",k:"직접 해보기",h:"도구마다 쓰는 길이 달라요",b:`<p>음식에 열을 건네는 마지막 길이 무엇인지 보세요.</p>`,
       c:S=>ctl(picks("도구","tool",TOOLS,S.tool))+`<p>${["뜨거운 쇠가 음식에 바로 닿아요. 닿은 면만 빠르게 익어요.","도는 물이 사방에서 닿아요. 100도를 넘지 못해서 타지 않아요.","뜨거운 공기가 돌고, 벽과 열선도 열을 쏘아요.","전자파가 음식 속 물 분자를 흔들어 열을 만들어요. 겉에 물기가 남기 쉬워서 잘 바삭해지지 않아요."][S.tool]}</p>`,
       scene:S=>{ const t=S.tool;
         if(t===0) return {B:[...burner(0,0,84),...fryPan(0,0,40,110,{id:"p1"}),{id:"egg",x:-50,y:-35,z:54,w:100,d:70,h:22,tone:"sun",face:"고기",fs:18}],L:[{id:"way",x:0,y:0,z:76,dy:-46,text:"주로 전도",tone:"sun"}]};
         if(t===1) return {B:[...burner(0,0,84),{id:"pot",x:-95,y:-95,z:40,w:190,d:190,h:110,...CYL,tone:"acc"},...[[-40,-30],[20,-40],[-10,20],[40,25]].map(([x,y],i)=>({id:"nd"+i,x:x-14,y:y-14,z:150,w:28,d:28,h:9,...CYL,tone:"sun thin"}))],L:[{id:"way",x:0,y:0,z:160,dy:-56,text:"주로 대류",tone:"sun"}]};
         const box=[{id:"ob",x:-130,y:-90,z:0,w:260,d:180,h:12,tone:"dark"},{id:"ol",x:-142,y:-102,z:0,w:12,d:192,h:150,tone:"dark"},{id:"ok",x:-130,y:-102,z:0,w:260,d:12,h:150,tone:"dark"}];
         if(t===2) return {B:[...box,...[-60,20,100].map((x,i)=>({id:"he"+i,x:x-60,y:-80,z:130,w:56,d:20,h:9,tone:"bad"})),{id:"loaf",x:-55,y:-30,z:12,w:110,d:80,h:44,tone:"sun",face:"빵"}],W:[[[-90,60,14],[-90,60,90],[-20,60,90]],[[100,60,90],[100,60,14],[70,60,14]]].map(p=>({p,tone:"acc",arrow:1,over:1})),L:[{id:"way",x:0,y:-90,z:150,dy:-26,text:"대류 + 복사",tone:"sun"}]};
         const wv=y=>Array.from({length:17},(_,i)=>[-126+i*5.2,y,40+Math.sin(i*Math.PI/4)*13]);
         return {B:[...box,{id:"dish",x:-45,y:-45,z:12,w:110,d:110,h:8,...CYL},{id:"loaf",x:-20,y:-20,z:20,w:60,d:60,h:36,...CYL,tone:"sun"}],W:[-10,40].map(y=>({p:wv(y),tone:"bad",over:1})),L:[{id:"way",x:0,y:-90,z:150,dy:-26,text:"전자파",tone:"sun"}]}; }}
    ]};
})();

/* ═════════ 2. 고기가 갈색이 되는 이유 ═════════ */
const L2=(()=>{
  // 두께 방향 1차원 열전도. 0.5mm 칸, 아래는 팬, 위는 공기. 겉의 물(film, mm)이 마르기 전에는 100도에서 멈춰요.
  const K=.5, RC=3.5e6, DX=5e-4, HP=800, HA=15, DT=.5;
  const grill=memo((cm,Tp,flip,sec,film,rest)=>{
    const n=Math.round(cm*20), T=Array(n).fill(5), w=[film,film], N=Math.round((sec+rest)/DT), surf=[], br=[false,false]; let up=false;
    for(let s=0;s<N;s++){
      const t=s*DT, on=t<sec; if(s%10===0) surf.push(T[0]);
      if(on) up=flip?Math.floor(t/flip)%2===1:t>=sec/2;
      const q=Array(n).fill(0); for(let i=0;i<n-1;i++){ const f=K*(T[i+1]-T[i])/DX; q[i]+=f; q[i+1]-=f; }
      const bot=up?n-1:0, top=up?0:n-1; q[bot]+=on?HP*(Tp-T[bot]):HA*(25-T[bot]); q[top]+=HA*(25-T[top]);
      for(let i=0;i<n;i++){ T[i]+=q[i]*DT/(RC*DX); if(T[i]>100){ const e=i===0?0:i===n-1?1:-1; if(e<0) T[i]=100; else if(w[e]>0){ w[e]-=(T[i]-100)*RC*DX/2.26e6; T[i]=100; } } }
      if(T[0]>=135) br[0]=true; if(T[n-1]>=135) br[1]=true;
    }
    surf.push(T[0]); return {T,surf,mid:n%2?T[(n-1)/2]:(T[n/2-1]+T[n/2])/2,up,br};
  });
  const tone=t=>t>=135?"dark":t>=68?"":t>=50?"sun":"bad", COLOR="빨강 덜 익음 · 노랑 촉촉함 · 흰색 바싹함 · 검정 갈색 겉면";
  const layers=(g,cm,z0)=>{ const N=9, h=11+cm*2.6, T=g.up?g.T.slice().reverse():g.T, br=g.up?[g.br[1],g.br[0]]:g.br, n=T.length;
    return Array.from({length:N},(_,i)=>{ const a=Math.floor(i/N*n), s=T.slice(a,Math.max(a+1,Math.floor((i+1)/N*n))), v=i===0?T[0]:i===N-1?T[n-1]:i===4?g.mid:s.reduce((x,y)=>x+y,0)/s.length; return {id:"ly"+i,x:-110,y:-60,z:z0+i*h,w:220,d:120,h:h-1,tone:(i===0&&br[0]||i===N-1&&br[1]?"dark":tone(v))+" thin",face:Math.floor(v)+"도",fs:12}; }); };
  const steak=(g,cm,fire)=>({B:[...burner(0,0,110,fire),...fryPan(0,0,42,140),...layers(g,cm,56)],V:[[0,0,240]],L:[]});
  const cook=S=>grill(S.cm,S.Tp,S.fl?60:0,S.min*60,.05,0), rested=rest=>grill(3,220,60,660,.05,rest*60), wet=S=>grill(3,220,9999,60,S.film,0).surf;
  const SAFE=[["덩어리 소고기",63],["간 소·돼지고기",71],["닭고기",74]];
  return {id:"brown",title:"고기가 갈색이 되는 이유",sub:"겉은 갈색으로, 속은 촉촉하게. 둘을 따로 맞추는 법이에요.",legend:MODEL,real:"실제로는",
    init:()=>({step:0,hot:0,film:.6,cm:3,Tp:220,fl:0,min:8,sec:90,rest:0,safe:0}), enter:()=>{}, acts:{},
    goals:[["갈색과 고소한 맛의 정체",0],["겉의 물기를 닦는 이유",1],["열이 속으로 들어가는 모습",2],["불, 두께, 뒤집기 맞추기",3],["쉬게 하는 이유와 안전한 온도",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["겉 온도",S.hot?"150도":"100도",1],["갈색 반응",S.hot?"빠름":"아주 느림",1]];
      if(s===1){ const i=wet(S).findIndex(v=>v>=140); return [["겉의 물",S.film.toFixed(1)+"mm",1],["140도까지",i<0?"60초 넘음":i*5+"초쯤",1]]; }
      if(s===5) return [["고기",SAFE[S.safe][0],1],["속 온도",SAFE[S.safe][1]+"도",1]];
      const g=s===2?grill(3,220,9999,S.sec,.05,0):s===4?rested(S.rest):cook(S);
      return [["가운데",Math.floor(g.mid)+"도",1],["아래쪽 겉",Math.floor(g.up?g.T.at(-1):g.T[0])+"도",0],s===4?["쉰 시간",S.rest+"분",1]:["굽는 시간",s===2?minSec(S.sec):S.min+"분",0]]; },
    steps:[
      {n:"갈색의 정체",k:"직접 해보기",h:"갈색은 새로 생긴 맛이에요",b:`<p>고기 겉의 단백질 조각과 당이 뜨거워지면 서로 붙어 <b>갈색과 고소한 향</b>을 만들어요. 마이야르 반응이라고 해요.</p>`,
       c:S=>ctl(picks("겉 온도","hot",["100도","150도"],S.hot))+`<p>${S.hot?"140도쯤부터 반응이 눈에 띄게 빨라져요. 빵 껍질과 커피 향도 같은 반응이에요.":"100도에서는 아주 느려요. 삶은 고기가 회갈색인 건 붉은 색소가 열에 변해서예요."}</p>`,
       scene:S=>({B:[{id:"am",x:S.hot?-97:-160,y:-34,z:0,w:120,d:68,h:44,tone:"acc",face:"단백질"},{id:"su",x:S.hot?24:60,y:-34,z:0,w:74,d:68,h:44,face:"당"},...(S.hot?[{id:"br",x:-97,y:-34,z:44,w:195,d:68,h:34,tone:"sun",face:"갈색 + 향",delay:350}]:[]),...[-90,0,90].map((x,i)=>flame("f"+i,x,70,S.hot?1.3:.6))],V:[[-160,-34,90],[140,80,0]],L:[]})},
      {n:"물기",k:"직접 해보기",h:"젖은 고기는 100도에 묶여요",b:`<p>물은 100도에서 끓어 날아가요. 겉에 물이 남아 있으면 팬의 열이 물을 날리는 데 쓰여서 <b>갈색이 될 만큼 뜨거워지지 못해요.</b></p>`,
       c:S=>ctl(range("겉에 남은 물","film",S.film,0,1,.1,S.film.toFixed(1)+"mm","닦음","흠뻑"))+`<p>막대는 5초마다 잰 겉 온도예요. ${S.film<.2?"금방 140도를 넘어요.":"물이 다 마른 뒤에야 온도가 올라가요."}</p>`,legend:"220도 팬에 두께 3cm 고기를 올린 계산이에요. 검정은 140도가 넘은 때예요.",
       scene:S=>{ const v=wet(S), b=v.map((t,i)=>({id:"bar"+i,x:-221+i*34,y:-30,z:0,w:32,d:60,h:t*.95,tone:t>=140?"dark":t>=99?"sun":"",grow:1,delay:i*25})); return {B:b,V:[[-221,-30,160],[221,-30,190],[221,30,0]],L:[above(b[0],"0초",{tone:"mute"}),above(b[12],`60초 ${Math.round(v[12])}도`)]}; }},
      {n:"속으로",k:"직접 해보기",h:"열은 속으로 천천히 들어가요",b:`<p>고기를 옆에서 자른 모습이에요. 한쪽만 구우면 아래부터 차례로 뜨거워져요.</p>`,
       c:S=>ctl(range("구운 시간","sec",S.sec,0,480,30,minSec(S.sec),"처음","8분"))+`<p>${S.sec===0?"아직 겉과 속이 모두 5도예요.":S.sec<60?"겉만 뜨겁고 속은 냉장고 온도 그대로예요.":"아래쪽은 뜨거운데 위쪽은 아직 차가워요. 그래서 뒤집어야 해요."}</p>`,legend:COLOR,
       scene:S=>steak(grill(3,220,9999,S.sec,.05,0),3,.95)},
      {n:"맞춰 굽기",k:"직접 해보기",h:"가운데를 63도로 맞춰 봐요",b:`<p>겉은 검정, 속은 노랑이 많으면 잘 구운 거예요.</p>`,
       c:S=>{ const g=cook(S), dry=g.T.filter(t=>t>=68&&t<135).length/g.T.length; return ctl(range("팬 온도","Tp",S.Tp,150,250,10,S.Tp+"도","약하게","세게")+range("두께","cm",S.cm,1,4,.5,S.cm+"cm","얇게","두껍게")+range("시간","min",S.min,1,18,1,S.min+"분","짧게","길게")+picks("뒤집기","fl",["한 번","1분마다"],S.fl))+`<p>${g.mid<63?"속이 아직 덜 익었어요.":g.mid>=68?"속까지 바싹해졌어요.":!(g.br[0]&&g.br[1])?"속은 맞았는데 겉이 갈색이 아니에요. 팬을 더 뜨겁게 해 보세요.":`좋아요! 바싹한 부분은 ${Math.round(dry*100)}%예요.`}</p>`; },legend:COLOR,
       scene:S=>steak(cook(S),S.cm,.5+(S.Tp-150)/180)},
      {n:"쉬게 하기",k:"직접 해보기",h:"불을 꺼도 속은 더 익어요",b:`<p>1분마다 뒤집으며 11분 구운 3cm 고기를 접시로 옮겼어요. 뜨거운 겉의 열이 계속 속으로 들어가요.</p>`,
       c:S=>ctl(range("쉬게 한 시간","rest",S.rest,0,10,1,S.rest+"분","바로","10분"))+`<p>${S.rest===0?"지금은 겉과 속의 온도 차이가 커요.":`가운데가 ${Math.floor(rested(0).mid)}도에서 ${Math.floor(rested(S.rest).mid)}도로 바뀌었어요.`} 안전 권고는 <b>불에서 내리기 전에</b> 63도를 넘기는 거예요.</p>`,legend:COLOR,
       scene:S=>({B:[{id:"plate",x:-150,y:-150,z:0,w:300,d:300,h:10,...CYL},...layers(rested(S.rest),3,10)],L:[]})},
      {n:"안전한 온도",k:"직접 해보기",h:"안전은 온도계로 확인해요",b:`<p>색만 봐서는 속 온도를 알 수 없어요. 미국 농무부가 권하는 속 온도예요.</p>`,
       c:S=>ctl(picks("고기","safe",SAFE.map(s=>s[0]),S.safe))+`<p><b>${SAFE[S.safe][1]}도 이상</b>. ${["불에서 내리기 전에 재고, 그 뒤 3분 쉬게 해요. 미디엄 레어는 이보다 낮은 온도예요.","갈면서 겉의 세균이 속까지 섞이기 때문이에요.","어느 부위든, 갈아 놓은 것이든 속까지 익혀야 해요."][S.safe]}</p>`,
       r:`한국 식품의약품안전처는 고기 속을 75도에서 1분 이상 익히라고 권해요.`,legend:"원리를 배우는 용도예요. 온도는 미국 농무부와 식품의약품안전처의 권고예요.",
       scene:S=>{ const b=SAFE.map(([n,t],i)=>({id:"th"+i,x:-165+i*125,y:-40,z:0,w:80,d:80,h:t*1.9,tone:i===S.safe?"bad":"",...CYL,grow:1,hit:["safe",i],delay:i*80})); return {B:b,L:[...b.map((x,i)=>above(x,SAFE[i][1]+"도",{tone:i===S.safe?"":"mute"})),{id:"nm",x:b[S.safe].x+40,y:40,z:0,dy:34,text:SAFE[S.safe][0],tone:"sun"}]}; }}
    ]};
})();

/* ═════════ 3. 빵이 부푸는 이유 ═════════ */
const L3=(()=>{
  const COL=6, ROW=4, LINKS=[]; for(let r=0;r<ROW;r++) for(let c=0;c<COL;c++){ const i=r*COL+c; if(c<COL-1) LINKS.push([i,i+1]); if(r<ROW-1) LINKS.push([i,i+COL]); }
  LINKS.sort((a,b)=>((a[0]*37+a[1]*61)%53)-((b[0]*37+b[1]*61)%53));
  const net=memo(m=>{ const n=Math.round(LINKS.length*(1-Math.exp(-m/4.5))), p=Array.from({length:COL*ROW},(_,i)=>i), f=i=>p[i]===i?i:(p[i]=f(p[i])); LINKS.slice(0,n).forEach(([a,b])=>p[f(a)]=f(b)); const cnt={}; p.forEach((_,i)=>cnt[f(i)]=(cnt[f(i)]||0)+1); const big=+Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0]; return {n,in:p.map((_,i)=>f(i)===big),size:cnt[big]}; });
  const co2=g=>g/180.16*2*.082057*300.15; // L, 27도 1기압. 당 1개 → 이산화탄소 2개
  // 온도에 따른 효모의 빠르기 (최저 2, 최적 33, 최고 46도로 둔 모델)
  const speed=T=>{ const a=2,o=33,b=46; if(T<=a||T>=b) return 0; return Math.max(0,(T-b)*(T-a)**2/((o-a)*((o-a)*(T-o)-(o-b)*(o+a-2*T)))); };
  const dough=(T,m)=>{ const v=1+m/75*speed(T)/speed(27); return v>3.2?{v:1.7,pop:true}:{v,pop:false}; };
  const dryAir=T=>(T+273.15)/300.15, swell=T=>dryAir(T)*(101.325-satP(27))/(101.325-satP(T));
  const dome=(w,h)=>[[-w/2,0],[w/2,0],[w/2,h*.55],...Array.from({length:11},(_,i)=>{ const a=i/10*Math.PI; return [Math.cos(a)*w/2*1.04,h*.6+Math.sin(a)*h*.4]; }),[-w/2,h*.55]];
  return {id:"bread",title:"빵이 부푸는 이유",sub:"밀가루 그물이 효모가 만든 가스를 가두는 이야기예요.",legend:MODEL,real:"실제로는",
    init:()=>({step:0,kn:2,g:3,T:27,m:60,o:27}), enter:()=>{}, acts:{},
    goals:[["반죽을 치대는 이유",0],["효모가 만드는 가스",1],["온도와 시간 맞추기",2],["오븐에서 더 부푸는 이유",3],["겉과 속이 다른 이유",4]],
    hud:S=>{ const s=S.step;
      if(s===0){ const n=net(S.kn); return [["이어진 곳",n.n+"곳",1],["가장 큰 그물",`${n.size} / 24`,1]]; }
      if(s===1) return [["먹은 당",S.g+"g",1],["이산화탄소",co2(S.g).toFixed(2)+"L",1]];
      if(s===2) return [["반죽 크기",dough(S.T,S.m).v.toFixed(1)+"배",1],["효모 빠르기",Math.round(speed(S.T)*100)+"%",0]];
      if(s===3) return [["방울 크기",swell(S.o).toFixed(2)+"배",1],["공기만이라면",dryAir(S.o).toFixed(2)+"배",0]];
      return [["겉","140도 넘음",0],["속","100도 아래",0]]; },
    steps:[
      {n:"그물 만들기",k:"직접 해보기",h:"치대면 그물이 생겨요",b:`<p>밀가루 속 단백질은 물을 만나 치대면 서로 이어져요. 이 질긴 그물이 <b>글루텐</b>이에요. 노란 건 한 덩어리로 이어진 그물이에요.</p>`,
       c:S=>ctl(range("치댄 시간","kn",S.kn,0,12,1,S.kn+"분","섞기만","많이"))+`<p>${net(S.kn).size<12?"아직 조각조각이에요. 가스가 새어 나가요.":"그물이 크게 이어졌어요. 이제 가스를 가둘 수 있어요."}</p>`,legend:"이어지는 순서는 예시예요.",
       scene:S=>{ const n=net(S.kn); return {B:n.in.map((on,i)=>({id:"n"+i,x:-195+(i%COL)*72,y:-125+Math.floor(i/COL)*72,z:0,w:34,d:34,h:16,...CYL,tone:on&&n.size>1?"sun":"",delay:i*15})),W:LINKS.slice(0,n.n).map(([a,b])=>({from:"n"+a,to:"n"+b,z:6,tone:n.in[a]?"sun":"solid"})),L:[]}; }},
      {n:"효모",k:"직접 해보기",h:"효모가 당을 먹고 가스를 내요",b:`<p>효모는 살아 있는 작은 생물이에요. 당을 먹고 <b>이산화탄소</b>와 알코올을 만들어요. 큰 상자가 생긴 가스의 부피예요.</p>`,
       c:S=>ctl(range("효모가 먹은 당","g",S.g,1,10,1,S.g+"g","조금","많이"))+`<p>당 3g만 먹어도 가스가 ${co2(3).toFixed(1)}L나 나와요.</p>`,legend:"당이 모두 가스와 알코올로 바뀐다고 보고 계산했어요. 27도, 1기압.",
       scene:S=>{ const s=Math.cbrt(co2(S.g)*1000)*9.5, B=Array.from({length:S.g},(_,i)=>({id:"su"+i,x:-225+(i%2)*30,y:-70+Math.floor(i/2)*30,z:0,w:24,d:24,h:20,delay:i*40}));
         [[0,0],[34,30],[0,60]].forEach(([x,y],i)=>B.push({id:"ye"+i,x:-115+x,y:-55+y,z:0,w:30,d:30,h:18,...CYL,tone:"acc"}));
         B.push({id:"gas",x:60,y:-s/2,z:0,w:s,d:s,h:s,tone:"sun",face:"CO₂",fs:Math.min(30,s*.3),grow:1});
         return {B,V:[[230,90,0],[60,-90,170]],W:[{p:[[-160,0,2],[-122,0,2]],tone:"solid",arrow:1,over:1},{p:[[-35,0,2],[20,0,2]],tone:"solid",arrow:1,over:1}],L:[{id:"ly",x:-85,y:50,z:0,dy:34,text:"효모",tone:"mute"}]}; }},
      {n:"발효",k:"직접 해보기",h:"따뜻하면 빨리 부풀어요",b:`<p>온도와 시간을 바꿔 반죽을 <b>2배</b>로 키워 보세요. 너무 오래 두면 그물이 찢어져 가라앉아요.</p>`,
       c:S=>{ const d=dough(S.T,S.m); return ctl(range("반죽 온도","T",S.T,5,45,1,S.T+"도","냉장고","따뜻함")+range("기다린 시간","m",S.m,0,240,10,S.m+"분","바로","4시간"))+`<p>${d.pop?"너무 부풀어서 꺼졌어요.":d.v>=1.8&&d.v<=2.3?"딱 좋아요! 오븐에 넣을 때예요.":S.T>42?"너무 뜨거워서 효모가 지쳐 느려졌어요.":d.v<1.8?"아직 덜 부풀었어요.":"조금 많이 부풀었어요."}</p>`; },legend:"27도에서 75분에 2배가 되는 반죽이라고 치고 계산했어요.",
       r:`냉장고에서 하룻밤 천천히 부풀리면 향이 더 깊어져요.`,
       scene:S=>{ const d=dough(S.T,S.m), ok=d.v>=1.8&&d.v<=2.3&&!d.pop, B=[{id:"base",x:-110,y:-110,z:0,w:220,d:220,h:8,...CYL,tone:"dark"},{id:"do",x:-85,y:-85,z:8,w:170,d:170,h:46*d.v,...CYL,tone:d.pop?"":"sun"}];
         [1,2,3].forEach(k=>B.push({id:"rk"+k,x:125,y:-130,z:8+46*(k-1),w:40,d:40,h:45,tone:k%2?"":"acc",face:k+"배",fs:15})); return {B,V:[[0,0,160]],L:[{id:"ok",x:0,y:0,z:8+46*d.v,dy:-52,text:d.v.toFixed(1)+"배",tone:ok?"sun":"mute"}]}; }},
      {n:"오븐",k:"직접 해보기",h:"오븐에서 한 번 더 부풀어요",b:`<p>방울 속 공기가 데워져 커져요. 그런데 더 큰 몫은 <b>물이 수증기로 바뀌어</b> 방울 속으로 들어가는 거예요.</p>`,
       c:S=>ctl(range("반죽 속 온도","o",S.o,27,80,1,S.o+"도","넣을 때","굳을 때"))+`<p>${S.o<45?"아직은 조금만 커져요.":S.o<70?"물이 수증기로 바뀌며 빠르게 커져요.":"이쯤이면 전분과 단백질이 굳어서 모양이 정해져요."}</p>`,legend:"방울이 자유롭게 커진다고 보고 기체 법칙과 수증기압으로 계산했어요.",
       scene:S=>{ const h=56*swell(S.o); return {B:[prism("loaf",dome(176,h).map(([x,z])=>[x,z+40]),{y:-55,t:110,tone:"sun"}),{id:"tin",x:-95,y:-60,z:0,w:190,d:120,h:40,tone:"dark",face:"빵틀",fs:19},...[-60,0,60].map((x,i)=>flame("f"+i,x,100,.6+S.o/110))],V:[[0,0,170]],L:[{id:"lf",x:0,y:0,z:40+h,dy:-40,text:swell(S.o).toFixed(2)+"배"}]}; }},
      {n:"껍질과 속",k:"개념",h:"겉은 갈색, 속은 촉촉해요",b:`<p>속에는 물이 남아 있어서 100도를 넘지 못해요. 겉은 바싹 말라 140도를 넘고, 고기처럼 <b>갈색 반응</b>이 일어나요.</p><p>방울이 있던 자리는 구멍으로 남아요.</p>`,
       scene:()=>({B:[prism("loaf",dome(230,140),{y:-70,t:120,tone:"sun"}),prism("crumb",dome(204,122).map(([x,z])=>[x,z+8]),{y:50,t:6,tone:""}),...[[-60,50,24],[-18,86,18],[34,60,28],[66,34,16],[-30,30,16],[4,106,14],[70,84,18],[-74,82,14]].map(([x,z,s],i)=>({id:"ho"+i,x:x-s/2,y:56,z:z-s/2,w:s,d:3,h:s,...WHEEL,tone:"sun thin",delay:200+i*60}))],L:[{id:"c1",x:0,y:-70,z:140,dy:-34,text:"겉: 갈색 껍질",tone:"sun"},{id:"c2",x:0,y:60,z:0,dy:38,text:"속: 촉촉해요"}]})}
    ]};
})();

/* ═════════ 4. 소스가 갈라지지 않는 이유 ═════════ */
const L4=(()=>{
  const TOTAL=24, SIZES=[200,50,10,3];
  const spread=(v,{k=100,tone="sun",z=14}={})=>{ const n=v.length, c=Math.max(1,Math.ceil(Math.sqrt(n*1.5))), r=Math.ceil(n/c), px=Math.min(130,350/c), py=Math.min(130,240/r); return v.map((d,i)=>{ const s=Math.min(Math.min(px,py)+(n===1?20:0),k*Math.cbrt(d.v/TOTAL)*1.2); return {id:"d"+d.id,x:((i%c)-(c-1)/2)*px-s/2,y:(Math.floor(i/c)-(r-1)/2)*py-s/2,z,w:s,d:s,h:Math.max(8,s*.3),...CYL,tone}; }); };
  const water=(w=390,d=270)=>({id:"wat",x:-w/2,y:-d/2,z:0,w,d,h:14,tone:"acc"});
  const stokes=um=>2/9*80*9.8*(um*5e-7)**2/1e-3; // m/s, 밀도 차 80kg/㎥
  const cover=g=>Math.min(1,g*469/60);           // 0.01mm 방울 100mL의 겉넓이 60㎡, 레시틴 1g이 덮는 넓이 약 469㎡
  const phi=ml=>ml/(ml+30), swollen=(c,T)=>Math.min(1,c/100/1.5*(1+12/(1+Math.exp(-(T-68)/4)))), visc=(c,T)=>(1-Math.min(.6,swollen(c,T))/.64)**-1.6, curd=T=>1/(1+Math.exp(-(T-70)/2));
  const word=s=>s<90?Math.round(s)+"초":s<5400?Math.round(s/60)+"분":Math.round(s/3600)+"시간";
  return {id:"sauce",title:"소스가 갈라지지 않는 이유",sub:"섞이지 않는 물과 기름을 붙잡아 두는 방법이에요.",legend:MODEL,real:"실제로는",
    init:()=>({step:0,v:[{id:0,v:TOTAL}],sz:0,min:5,em:.05,oil:60,c:4,T:60,Y:55}), enter:S=>{ S.v=[{id:0,v:TOTAL}]; },
    acts:{shake:S=>{ S.v=Array.from({length:TOTAL},(_,i)=>({id:i,v:1})); },
      merge:S=>{ for(let k=Math.ceil(S.v.length/9);k>0;k--){ if(S.v.length<2) return false; S.v.sort((a,b)=>a.v-b.v); const a=S.v.shift(); S.v[0].v+=a.v; } S.v.sort((a,b)=>a.id-b.id); if(S.v.length<2) return false; }},
    goals:[["기름방울이 다시 합쳐지는 이유",0],["잘게 쪼개면 좋은 이유",1],["유화제가 하는 일",2],["마요네즈가 되직한 이유",3],["전분과 온도 다루기",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["기름방울",S.v.length+"개",1],["물과 닿는 넓이",(S.v.reduce((a,d)=>a+d.v**(2/3),0)/TOTAL**(2/3)).toFixed(1)+"배",1]];
      if(s===1) return [["방울 지름",SIZES[S.sz]/1000+"mm",1],["5cm 떠오르는 데",word(.05/stokes(SIZES[S.sz])),1]];
      if(s===2) return [["유화제",S.em.toFixed(2)+"g",1],["덮인 겉면",Math.round(cover(S.em)*100)+"%",1]];
      if(s===3) return [["기름의 비율",Math.round(phi(S.oil)*100)+"%",1],["방울",phi(S.oil)>.74?"눌려 찌그러짐":"동그란 모양",1]];
      if(s===4) return [["알갱이가 찬 자리",Math.round(swollen(S.c,S.T)*100)+"%",1],["되직한 정도","물의 "+visc(S.c,S.T).toFixed(1)+"배",1]];
      return [["온도",S.Y+"도",1],["굳은 단백질",Math.round(curd(S.Y)*100)+"%",1]]; },
    steps:[
      {n:"흔들기",k:"직접 해보기",h:"기름은 자꾸 다시 모여요",b:`<p>물과 기름을 흔들면 기름이 방울로 흩어져요. 하지만 가만히 두면 <b>방울끼리 만나 합쳐져요.</b> 물과 닿는 넓이를 줄이려는 거예요.</p>`,
       c:S=>ctl(act("shake","세게 흔들기")+playBtn("merge","가만히 두기",420,1))+`<p>${S.v.length===1?"흔들면 같은 양의 기름이 24방울로 쪼개져요.":S.v.length===TOTAL?"이제 가만히 둬 보세요.":"작은 방울이 다른 방울에 합쳐지고 있어요."}</p>`,
       scene:S=>({B:[water(),...spread(S.v)],L:[{id:"wl",x:-150,y:135,z:0,dy:30,text:"물",tone:"mute"}]})},
      {n:"잘게 쪼개기",k:"직접 해보기",h:"작은 방울은 느리게 떠올라요",b:`<p>기름은 물보다 가벼워서 위로 떠요. 그런데 방울이 <b>10분의 1로 작아지면 100배 느려져요.</b> 그래서 잘게 쪼갤수록 오래 섞여 있어요.</p>`,
       c:S=>ctl(picks("방울 지름","sz",SIZES.map(s=>s/1000+"mm"),S.sz)+GAP+range("지난 시간","min",S.min,0,60,1,S.min+"분","방금","1시간"))+`<p>${SIZES[S.sz]>=50?"대충 저은 소스는 금방 갈라져요.":"곱게 쪼갠 소스는 한참 그대로예요."}</p>`,legend:"맑은 물 속 작은 방울이 떠오르는 속도(스토크스 식)로 계산했어요.",
       scene:S=>{ const r=[30,22,15,11][S.sz], up=stokes(SIZES[S.sz])*S.min*60/.05*150, B=[{id:"jb",x:-100,y:-50,z:0,w:200,d:100,h:10,tone:"dark"},{id:"jl",x:-108,y:-58,z:0,w:8,d:108,h:190,tone:"dark"},{id:"jk",x:-100,y:-58,z:0,w:200,d:8,h:190,tone:"acc"}];
         for(let i=0;i<24;i++){ const c=i%6, w=Math.floor(i/6); B.push({id:"o"+i,x:-92+c*32+(32-r)/2,y:-30+w*14,z:Math.min(164-(3-w)*r*.62,14+w*40+up),w:r,d:12,h:r,...WHEEL,tone:"sun thin"}); }
         return {B,V:[[0,0,220]],L:up>=100?[{id:"top",x:0,y:-50,z:190,dy:-26,text:"기름이 다 떴어요",tone:"sun"}]:[]}; }},
      {n:"유화제",k:"직접 해보기",h:"유화제가 방울을 감싸요",b:`<p>노른자 속 레시틴은 한쪽은 물을, 한쪽은 기름을 좋아해요. 방울 겉에 줄지어 서서 <b>방울끼리 못 붙게</b> 막아요. 이게 유화제예요.</p>`,
       c:S=>ctl(range("유화제","em",S.em,0,.2,.01,S.em.toFixed(2)+"g","없음","넉넉히"))+`<p>${cover(S.em)<.6?"빈틈으로 방울끼리 닿아 합쳐져요.":cover(S.em)<1?"거의 다 감쌌어요.":"빈틈없이 감쌌어요. 아주 적은 양으로도 충분해요."}</p>`,legend:"기름 100mL를 0.01mm 방울로 쪼갰을 때의 겉넓이로 계산했어요.",
       scene:S=>{ const k=Math.round(cover(S.em)*14), ok=cover(S.em)>=.6, far=ok?112:52, B=[water(430,230)];
         [-1,1].forEach((g,j)=>{ B.push({id:"big"+j,x:g*far-52,y:-52,z:14,w:104,d:104,h:26,...CYL,tone:"sun",top:"기름",ts:20}); for(let i=0;i<k;i++){ const a=(i+.5-k/2)/14*2*Math.PI+(j?0:Math.PI), x=g*far+Math.cos(a)*68, y=Math.sin(a)*68; B.push({id:`h${j}_${i}`,x:x-9,y:y-9,z:14,w:18,d:18,h:16,...CYL,tone:"dark thin",delay:i*25}); } });
         return {B,L:ok?[]:[{id:"mg",x:0,y:-115,z:14,dy:-30,text:"붙어 버려요",tone:"bad"}]}; }},
      {n:"마요네즈",k:"직접 해보기",h:"방울이 꽉 차면 되직해져요",b:`<p>노른자의 물 30mL에 기름을 조금씩 넣어요. 방울이 많아질수록 서로 걸려 소스가 되직해져요. 같은 크기의 동그란 방울은 가장 촘촘해도 <b>74%쯤만</b> 차서, 더 넣으면 눌려 찌그러져요.</p>`,
       c:S=>ctl(range("넣은 기름","oil",S.oil,10,200,5,S.oil+"mL","조금","많이"))+`<p>${phi(S.oil)>.83?"물이 너무 적어요. 조금만 잘못 저어도 갈라져요.":phi(S.oil)>.74?"숟가락이 설 만큼 되직해요.":phi(S.oil)>.6?"방울이 붐벼서 점점 되직해져요.":"아직 주르륵 흘러요."}</p>`,legend:"방울 크기는 기름의 비율로 계산했어요.",
       scene:S=>{ const p=phi(S.oil), sq=p>.74, s=Math.cbrt(Math.min(1,p/.74))*52+(sq?(p-.74)*24:0), B=[water(360,250)]; for(let i=0;i<24;i++) B.push({id:"m"+i,x:((i%6)-2.5)*56-s/2,y:(Math.floor(i/6)-1.5)*56-s/2,z:14,w:s,d:s,h:22,...(sq?{axis:"z",p:[[.32,-.5],[.5,-.32],[.5,.32],[.32,.5],[-.32,.5],[-.5,.32],[-.5,-.32],[-.32,-.5]]}:CYL),tone:"sun"}); return {B,L:[]}; }},
      {n:"전분",k:"직접 해보기",h:"전분은 부풀어 길을 막아요",b:`<p>전분 알갱이는 60도를 넘으면 물을 빨아들여 크게 부풀어요. 알갱이가 서로 부딪혀 <b>소스가 되직해져요.</b></p>`,
       c:S=>ctl(range("전분","c",S.c,1,7,.5,S.c+"%","묽게","진하게")+range("온도","T",S.T,20,95,5,S.T+"도","찬물","끓기 직전"))+`<p>${S.T<65?"아직 생가루라 묽어요. 더 데워 보세요.":visc(S.c,S.T)>15?"거의 풀처럼 됐어요.":"알갱이가 부풀어 걸쭉해졌어요."}</p>`,legend:"알갱이가 차지하는 부피로 되직한 정도를 어림한 모델이에요.",
       scene:S=>{ const n=Math.round(S.c*4), s=52*Math.cbrt(swollen(S.c,S.T)/(S.c/150)/13), B=[...burner(0,90,110,S.T/90),{id:"pot",x:-205,y:-135,z:40,w:410,d:270,h:22,tone:"dark"}];
         for(let i=0;i<n;i++) B.push({id:"g"+i,x:-160+(i%7)*53.3-s/2,y:-92+Math.floor(i/7)*60-s/2,z:62,w:s,d:s,h:s*.4,...CYL,tone:S.T>=65?"sun":""}); return {B,L:[]}; }},
      {n:"너무 뜨거우면",k:"직접 해보기",h:"노른자 소스는 은근하게",b:`<p>달걀노른자를 쓴 소스는 너무 뜨거우면 <b>단백질이 굳어 덩어리</b>가 되고, 붙잡고 있던 기름이 빠져나와요.</p>`,
       c:S=>ctl(range("소스 온도","Y",S.Y,40,85,1,S.Y+"도","따뜻하게","뜨겁게"))+`<p>${curd(S.Y)<.1?"방울이 고르게 퍼져 있어요.":curd(S.Y)<.6?"덩어리가 생기기 시작했어요. 바로 불에서 내리세요.":"갈라졌어요. 방울이 합쳐져 큰 기름이 됐어요."}</p>`,legend:"노른자가 70도 안팎에서 굳는다고 보고 만든 모델이에요.",
       r:`크림소스도 팔팔 끓이면 갈라지기 쉬워요. 약하게 익히는 노른자 소스에는 살균한 달걀을 쓰는 게 안전해요.`,
       scene:S=>{ const f=curd(S.Y), n=Math.max(2,Math.round(24*(1-f))); return {B:[...burner(0,90,110,S.Y/95),{...water(),z:40,tone:"dark"},...spread(Array.from({length:n},(_,i)=>({id:i,v:24/n})),{tone:f>.6?"bad":"sun",z:54})],L:[]}; }}
    ]};
})();

/* ═════════ 5. 라면 물 맞추기 ═════════ */
const L5=(()=>{
  const SALT=1.7*2.54, LIQ=2.26e6; // 나트륨 1,700mg → 소금 4.3g (예시)
  const pctSalt=ml=>SALT/(ml+SALT)*100, FIRE=[["약한 불",500],["중간 불",1000],["센 불",1800]];
  const lost=(w,min)=>w*min*60/LIQ*1000, boilSec=(ml,w)=>ml/1000*4186*80/w;
  // 둥근 면 속으로 물이 스며드는 정도 (원기둥 확산, 겉 = 1)
  const D=4e-10, noodle=memo((mm,min)=>{ const n=30, dr=mm/2000/n, c=Array(n).fill(0), dt=.2*dr*dr/D, N=Math.round(min*60/dt);
    for(let s=0;s<N;s++){ let p=0; const q=[]; for(let i=0;i<n;i++){ const r=(i+1)*dr, o=i<n-1?(c[i+1]-c[i])/dr*r:(1-c[i])/(dr/2)*r; q[i]=(o-p)/((i+.5)*dr*dr); p=o; } for(let i=0;i<n;i++) c[i]+=D*q[i]*dt; }
    let a=0,b=0; c.forEach((v,i)=>{ a+=v*(i+.5); b+=i+.5; }); const k=c.findIndex(v=>v>=.5); return {c,avg:a/b,core:k<0?1:k/n}; });
  const airP=m=>101.325*(1-2.25577e-5*m)**5.25588, PLACE=[["한라산 정상",1947],["평지",0],["압력솥",-1]], place=i=>i===2?202.65:airP(PLACE[i][1]);
  const soup=ml=>{ const h=ml*.17; return [...potCut(-120,-55,40,240,110,150),{id:"soup",x:-120,y:-55,z:48,w:240,d:108,h,tone:"acc"},...Array.from({length:13},(_,i)=>({id:"sa"+i,x:-108+((i*83)%216),y:53,z:48+((i*47)%100)/100*Math.max(0,h-10),w:10,d:4,h:10,tone:"sun thin"}))]; };
  return {id:"ramen",title:"라면 물 맞추기",sub:"물 한 컵 차이가 맛과 시간을 어떻게 바꾸는지 계산해요.",legend:"국물 나트륨 1,700mg인 라면을 예로 실제 계산했어요.",real:"실제로는",
    init:()=>({step:0,ml:550,fire:1,min:4,mm:1.2,nt:3,alt:0,pl:1}), enter:()=>{}, acts:{},
    goals:[["물 양과 짠맛",0],["끓이는 동안 줄어드는 물",1],["물이 많으면 오래 걸리는 이유",2],["면 속까지 물이 드는 시간",3],["산에서 면이 안 익는 이유",5]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["물",S.ml+"mL",1],["소금 농도",pctSalt(S.ml).toFixed(2)+"%",1]];
      if(s===1){ const l=lost(FIRE[S.fire][1],S.min); return [["날아간 물",Math.round(l)+"mL",1],["남은 국물",Math.round(550-l)+"mL",1],["소금 농도",pctSalt(550-l).toFixed(2)+"%",1]]; }
      if(s===2) return [["불",FIRE[S.fire][1].toLocaleString("ko-KR")+"W",1],["550mL 끓기까지",minSec(boilSec(550,FIRE[S.fire][1])),1]];
      if(s===3){ const n=noodle(S.mm,S.nt); return [["스며든 물",Math.round(n.avg*100)+"%",1],["남은 심",Math.round(n.core*100)+"%",1]]; }
      if(s===4) return [["높이",S.alt.toLocaleString("ko-KR")+"m",1],["끓는 온도",Math.round(boilAt(airP(S.alt)))+"도",1]];
      const p=place(S.pl); return [["누르는 힘",(p/101.325).toFixed(2)+"기압",1],["끓는 온도",Math.round(boilAt(p))+"도",1]]; },
    steps:[
      {n:"물과 짠맛",k:"직접 해보기",h:"소금은 그대로, 물만 달라져요",b:`<p>스프 속 소금의 양은 정해져 있어요. 물을 적게 넣으면 <b>같은 소금이 좁은 곳에 모여</b> 짜져요. 노란 알갱이가 소금이에요.</p>`,
       c:S=>ctl(range("물","ml",S.ml,350,750,10,S.ml+"mL","적게","많이"))+`<p>${S.ml===550?"봉지에 흔히 적힌 550mL예요.":`550mL일 때보다 소금기가 <b>${Math.abs(Math.round((pctSalt(S.ml)/pctSalt(550)-1)*100))}% 더 ${S.ml<550?"진해요":"옅어요"}</b>.`}</p>`,
       r:`국물을 남기면 소금을 덜 먹게 돼요. 봉지에 적힌 나트륨 양에 2.5를 곱하면 소금으로 따진 양이에요.`,
       scene:S=>({B:[...burner(0,0,100),...soup(S.ml)],V:[[0,0,200]],L:[]})},
      {n:"졸아드는 물",k:"직접 해보기",h:"끓는 동안 물이 날아가요",b:`<p>물 550mL로 시작해도, 끓는 내내 수증기로 빠져나가요. <b>센 불로 오래 끓일수록 짜져요.</b></p>`,
       c:S=>ctl(picks("불","fire",FIRE.map(f=>f[0]),S.fire)+GAP+range("끓인 시간","min",S.min,0,10,1,S.min+"분","바로","10분"))+`<p>${S.min===0?"시간을 늘려 보세요.":lost(FIRE[S.fire][1],S.min)>150?"물을 처음에 더 넉넉히 잡아야 해요.":"아직 조금만 줄었어요."}</p>`,legend:"물에 들어간 열이 모두 수증기를 만든다고 보고 계산했어요. 뚜껑은 열려 있어요.",
       scene:S=>{ const l=lost(FIRE[S.fire][1],S.min), n=Math.round(l/30), B=[...burner(0,0,100,.5+S.fire*.3),...soup(550-l)]; for(let i=0;i<n;i++) B.push({id:"st"+i,x:-92+(i%5)*42,y:-20+(i%2)*18,z:202+Math.floor(i/5)*24,w:18,d:18,h:12,...CYL,tone:"thin",delay:i*30}); return {B,V:[[0,0,290]],L:[]}; }},
      {n:"끓이는 시간",k:"직접 해보기",h:"물이 두 배면 시간도 두 배예요",b:`<p>20도 물을 100도까지 데우는 데 드는 열은 물의 양에 똑같이 비례해요. 막대가 <b>끓기까지 걸리는 시간</b>이에요.</p>`,
       c:S=>ctl(picks("불","fire",FIRE.map(f=>f[0]),S.fire))+`<p>그래서 라면 2개를 끓이면 물이 끓기를 기다리는 시간이 확 늘어요.</p>`,legend:"불의 열 가운데 물에 실제로 들어간 몫(W)으로 계산했어요.",
       scene:S=>{ const A=[275,550,825,1100], sec=A.map(m=>boilSec(m,FIRE[S.fire][1])), b=A.map((m,i)=>({id:"bar"+i,x:-205+i*112,y:-35,z:0,w:74,d:70,h:8+sec[i]*.22,tone:i===1?"acc":"",grow:1,delay:i*60}));
         return {B:[...b,...A.map((m,i)=>({id:"ml"+i,x:-214+i*112,y:60,z:0,w:94,d:40,h:8,top:m+"mL",ts:16,tone:"sun"}))],V:[[168,0,200]],L:b.map((x,i)=>above(x,(sec[i]/60).toFixed(1)+"분",{tone:i===1?"":"mute"}))}; }},
      {n:"면 익히기",k:"직접 해보기",h:"물이 겉에서 속으로 스며요",b:`<p>면을 자른 모습이에요. 가운데 흰 부분이 아직 물이 덜 든 <b>심</b>이에요. 굵기가 2배면 시간은 4배쯤 걸려요.</p>`,
       c:S=>{ const n=noodle(S.mm,S.nt); return ctl(range("면 굵기","mm",S.mm,1,3,.1,S.mm.toFixed(1)+"mm","소면","우동")+range("삶은 시간","nt",S.nt,0,12,.5,S.nt+"분","바로","12분"))+`<p>${n.core>.5?"심이 많이 남았어요.":n.core>0?"심이 살짝 있는 꼬들한 면이에요.":n.avg>.97?"퍼진 면이 됐어요.":"속까지 익었어요."}</p>`; },legend:"물이 퍼지는 빠르기를 예시 값으로 정하고 계산했어요.",
       scene:S=>{ const n=noodle(S.mm,S.nt), R=60+S.mm*28, B=[]; const ks=[6,5,4,3,2,1].map(k=>["ri"+(k-1),k/6]); if(n.core>0&&!ks.some(k=>Math.abs(k[1]-n.core)<.01)) ks.push(["rc",n.core]); ks.sort((a,b)=>b[1]-a[1]); ks.forEach(([id,q],i)=>{ const r=R*q, v=n.c[Math.max(0,Math.round(q*30)-3)]; B.push({id,x:-r,y:-r,z:i*9,w:2*r,d:2*r,h:9,...CYL,tone:q<n.core+.01?"":v<.85?"sun":"acc"}); }); return {B,V:[[140,140,0],[-140,-140,0]],L:n.core>0?[{id:"co",x:0,y:0,z:ks.length*9,dy:-40,text:"심"}]:[]}; }},
      {n:"높은 산",k:"직접 해보기",h:"산에서는 낮은 온도에 끓어요",b:`<p>높이 올라갈수록 공기가 누르는 힘이 약해져요. 그러면 물이 <b>100도가 되기 전에</b> 끓어 버려서 면이 잘 안 익어요.</p>`,
       c:S=>ctl(range("높이","alt",S.alt,0,8800,100,S.alt.toLocaleString("ko-KR")+"m","바닷가","에베레스트"))+`<p>${S.alt<500?"평지에서는 100도쯤에서 끓어요.":S.alt<3000?"조금 더 오래 끓이면 돼요.":"아무리 세게 끓여도 이 온도보다 뜨거워지지 않아요."}</p>`,legend:"표준 대기와 수증기압 식으로 계산했어요.",
       scene:S=>{ const h=10+S.alt*.019; return {B:[prism("mt",[[-230,0],[130,0],[-50,190]],{y:-110,t:60,tone:"acc"}),prism("snow",[[-50,190],[-92.6,145],[-70,152],[-52,138],[-32,152],[-7.4,145]],{y:-49,t:5,tone:""}),{id:"gr",x:60,y:-30,z:0,w:100,d:100,h,tone:"dark"},{id:"pot",x:76,y:-14,z:h,w:68,d:68,h:42,...CYL,tone:"sun"}],V:[[110,20,255]],L:[{id:"bp",x:110,y:20,z:h+42,dy:-40,text:Math.round(boilAt(airP(S.alt)))+"도"}]}; }},
      {n:"압력솥",k:"직접 해보기",h:"세게 누르면 더 뜨겁게 끓어요",b:`<p>압력솥은 산과 반대예요. 수증기를 조금씩만 내보내 안쪽을 세게 누르면 물이 <b>100도를 넘어서</b> 끓어요. 그래서 질긴 고기도 빨리 익어요.</p>`,
       c:S=>ctl(picks("어디서 끓일까요?","pl",PLACE.map(p=>p[0]),S.pl))+`<p>${["공기가 덜 눌러서 일찍 끓어요.","공기가 누르는 힘은 1기압이에요.","갇힌 수증기가 평지의 두 배로 눌러요."][S.pl]}</p>`,legend:"압력솥은 2기압(평지 공기의 2배)으로 계산했어요.",
       r:`김이 나오는 구멍은 막지 말고, 압력이 다 빠진 뒤에 열어요. 뜨거운 물이 한꺼번에 끓어 넘칠 수 있어요.`,
       scene:S=>{ const T=boilAt(place(S.pl)), n=[2,3,6][S.pl], W=Array.from({length:n},(_,i)=>{ const x=-60+i*120/(n-1); return {p:[[x,0,250],[x,0,190]],tone:"bad",arrow:1,over:1}; });
         return {B:[...burner(0,0,90),{id:"pot",x:-95,y:-95,z:40,w:190,d:190,h:105,...CYL,tone:"acc"},...(S.pl===2?[{id:"lid",x:-99,y:-99,z:145,w:198,d:198,h:16,...CYL,tone:"dark"},{id:"nob",x:-14,y:-14,z:161,w:28,d:28,h:18,...CYL,tone:"sun"}]:[]),{id:"tb",x:150,y:-40,z:0,w:54,d:54,h:T*1.6,tone:"sun",grow:1}],W,V:[[0,0,265]],L:[{id:"tt",x:177,y:-13,z:T*1.6,dy:-30,text:Math.round(T)+"도"}]}; }}
    ]};
})();

startApp("cook",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
