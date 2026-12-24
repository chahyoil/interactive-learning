/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
/* 화면을 똑바로 바라보는 그림: [오른쪽, 위] 점들을 (x,y,z)에 세운 얇은 판으로 바꿔요. */
const U=(()=>{
  const flat=(a,b,[x,y,z])=>[x+a/C,y,z+b+a/(2*C)];
  const scr=(id,pt,at,o={})=>prism(id,pt.map(([a,b])=>{ const q=flat(a,b,at); return [q[0],q[2]]; }),{y:at[1],t:2,...o});
  const circ=(r,n=32)=>Array.from({length:n},(_,i)=>[r*Math.cos(i/n*2*Math.PI),r*Math.sin(i/n*2*Math.PI)]);
  const ball=(id,x,y,z,r,o={})=>scr(id,circ(r),[x,y,z],o);
  // 동그라미 여러 개를 합친 바깥선
  const cloud=(id,at,k=1,o={})=>{ const cs=[[-27,-2,15],[-8,9,20],[16,7,17],[33,-3,12]].map(c=>c.map(v=>v*k));
    return scr(id,Array.from({length:48},(_,i)=>{ const t=i/48*2*Math.PI, c=Math.cos(t), s=Math.sin(t); let m=4; for(const [x,y,r] of cs){ const b=x*c+y*s, q=b*b-(x*x+y*y-r*r); if(q>0) m=Math.max(m,b+Math.sqrt(q)); } return [m*c,m*s]; }),at,o); };
  // 반쪽 원: dir(화면 각도) 쪽 절반
  const half=(id,x,y,z,r,dir,o)=>scr(id,Array.from({length:17},(_,i)=>{ const t=dir-Math.PI/2+i/16*Math.PI; return [r*Math.cos(t),r*Math.sin(t)]; }),[x,y,z],o);
  const strip=(path,th)=>{ const up=[], dn=[]; path.forEach((p,i)=>{ const a=path[Math.max(0,i-1)], b=path[Math.min(path.length-1,i+1)], L=Math.hypot(b[0]-a[0],b[1]-a[1])||1, n=[-(b[1]-a[1])/L*th/2,(b[0]-a[0])/L*th/2]; up.push([p[0]+n[0],p[1]+n[1]]); dn.push([p[0]-n[0],p[1]-n[1]]); }); return [...up,...dn.reverse()]; };
  // 화면 속 자리는 그대로 두고 앞(k>0)이나 뒤(k<0)로만 옮겨요.
  const near=([x,y,z],k)=>[x+k,y+k,z+k];
  const ring=(r,z=2,n=72)=>Array.from({length:n+1},(_,i)=>[r*Math.cos(i/n*2*Math.PI),r*Math.sin(i/n*2*Math.PI),z]);
  return {flat,scr,circ,ball,cloud,half,strip,ring,near,num:n=>Math.round(n).toLocaleString("ko-KR"),SIMPLE:"원리를 배우려고 단순하게 만든 그림과 계산이에요."};
})();

/* ═════════ 1. 땅이 움직이는 이유 ═════════ */
const L1=(()=>{
  const LAY=[["지각",150,"","0~약 35km","단단한 바위","우리가 사는 얇은 껍질이에요. 바다 밑은 더 얇아요."],["맨틀",142,"sun","~약 2,890km","뜨거운 바위","지구 부피의 대부분이에요. 단단하지만 아주 천천히 흘러요."],["외핵",82,"bad","~약 5,150km","녹은 쇠","쇠가 녹아 흘러요. 여기서 지구 자기장이 생겨요."],["내핵",29,"acc","~6,371km","단단한 쇠","가장 뜨겁지만, 엄청난 압력 때문에 굳어 있어요."]];
  const KIND=[["벌어지는 곳","바다 밑 산맥","틈으로 마그마가 올라와 새 땅이 돼요."],["부딪히는 곳","화산과 깊은 골","무거운 바다 쪽 판이 밑으로 들어가요."],["어긋나는 곳","지진","옆으로 스치며 길과 울타리가 끊어져요."]];
  const coast=y=>{ const k=[[-110,0],[-70,20],[-30,-16],[5,30],[45,6],[80,-12],[110,4]]; for(let i=1;i<k.length;i++) if(y<=k[i][0]) return k[i-1][1]+(k[i][1]-k[i-1][1])*(y-k[i-1][0])/(k[i][0]-k[i-1][0]); return 4; };
  const CY=[-110,-70,-30,5,45,80,110], km=S=>S.v*S.yr*10;   // 1cm/년 = 10km/백만 년
  const thick=S=>35/(1-S.sq/100), rise=S=>(thick(S)-35)*(1-2.8/3.3);   // 두께 보존 + 뜨는 힘의 균형
  function convect(S){
    const B=[{id:"wall",x:-215,y:-80,z:26,w:430,d:16,h:160},{id:"core",x:-215,y:-80,z:0,w:430,d:110,h:26,tone:"bad",face:"뜨거운 핵",fs:20}];
    for(const s of [-1,1]){
      for(let k=0;k<6;k++){ const f=S.t*S.heat*.35+k/6*2*Math.PI; B.push(U.ball(`b${s}_${k}`,s*(112-78*Math.cos(f)),-30,106+50*Math.sin(f),11,{tone:Math.cos(f)>0?"sun":"dark"})); }
      const off=(S.t*S.heat*9)%72; for(let k=-1;k<3;k++){ const a=Math.max(2,k*72+off), b=Math.min(215,k*72+off+68); if(b-a>3) B.push({id:`pl${s}_${k}`,x:s>0?a:-b,y:-80,z:187,w:b-a,d:110,h:16,tone:"acc"}); }
    }
    return {B,V:[[-215,30,0],[215,-80,205]]};
  }
  function edge(S){
    const m=S.m, B=[], W=[], L=[];
    if(S.kind===0){ const g=m*.8; B.push({id:"base",x:-240,y:-80,z:0,w:480,d:160,h:26,tone:"sun",face:"맨틀",fs:20},{id:"pa",x:-196-g/2,y:-80,z:28,w:186,d:160,h:34,face:"왼쪽 판"},{id:"pb",x:10+g/2,y:-80,z:28,w:186,d:160,h:34,face:"오른쪽 판"},{id:"mg",x:-8-g/2,y:-80,z:28,w:16+g,d:160,h:30+m*.28,tone:"bad"}); }
    else if(S.kind===1){ const s=m*1.1, path=[], at=q=>q<230?[-240+q,105]:[-10+(q-230)*.79,105-(q-230)*.61]; for(const q of [s,230,...[1,2,3].map(i=>230+s*i/3)]) if(q>=s&&(path.length===0||at(q)[0]>path.at(-1)[0]+1)) path.push(at(q));
      B.push({id:"base",x:-240,y:-90,z:0,w:480,d:16,h:92,tone:"sun"},prism("pa",U.strip(path,26),{y:-66,t:130,tone:"acc"}),prism("pb",[[6,130],[230,130],[230,80],[74,80]],{y:-66,t:130}),prism("mt",[[62,0],[92,m*.62+4],[106,m*.62+4],[140,0]].map(([x,z])=>[x,130+z]),{y:-40,t:70,tone:"dark"}));
      L.push({id:"sl",x:-110,y:64,z:92,dy:34,text:"바다 쪽 판"},{id:"cl",x:190,y:64,z:80,dy:30,text:"육지 판"}); if(m>45) W.push({p:[[99,66,62],[99,66,126]],tone:"bad",over:1,arrow:1}); }
    else { const s=m*.55; B.push({id:"base",x:-240,y:-90,z:0,w:480,d:180,h:22,tone:"sun"},{id:"pa",x:-170-s,y:-84,z:24,w:340,d:80,h:36},{id:"pb",x:-170+s,y:4,z:24,w:340,d:80,h:36,face:"오른쪽으로 가는 판",fs:20},{id:"r1",x:-16-s,y:-84,z:61,w:32,d:80,h:4,tone:"dark"},{id:"r2",x:-16+s,y:4,z:61,w:32,d:80,h:4,tone:"dark"}); for(let k=0;k<5;k++) for(const q of [0,1]) B.push({id:`fn${q}_${k}`,x:70+(q?s:-s),y:-76+q*88+k*15,z:61,w:6,d:6,h:18,tone:"sun thin"}); }
    return {B,W,L,V:[[-245,80,0],[245,-80,150]]};
  }
  return {id:"plates",title:"땅이 움직이는 이유",sub:"지구 속을 잘라 보고, 대륙이 떠다니는 까닭을 찾아요.",legend:U.SIMPLE,real:"실제로는",
    init:()=>({step:0,l:1,t:0,heat:2,kind:0,m:40,v:2.5,yr:100,gap:100,sq:20}), enter:()=>{},
    acts:{flow:(S,dt)=>{ S.t+=dt; }},
    goals:[["지구 속의 네 층",0],["맨틀이 흐르는 까닭",1],["판이 만나는 세 가지 방법",2],["대륙이 움직이는 빠르기",3],["산이 높아지는 원리",5]],
    hud:S=>[[["층",LAY[S.l][0],1],["깊이",LAY[S.l][3],0],["상태",LAY[S.l][4],0]],[["판 속도(예시)",`1년에 ${S.heat*2}cm`,1],["맨틀","아주 느리게 흐르는 바위",0]],[["경계",KIND[S.kind][0],1],["생기는 것",KIND[S.kind][1],0]],[["벌어진 거리",U.num(km(S))+"km",1],["평생(80년) 동안",(S.v*.8).toFixed(1)+"m",0]],[["두 대륙",S.gap===0?"딱 맞아요":S.gap===100?"지금처럼 멀어요":"벌어지는 중",1]],[["땅껍질 두께",Math.round(thick(S))+"km",1],["솟은 높이",rise(S).toFixed(1)+"km",1]]][S.step],
    steps:[
      {n:"지구 속",k:"직접 해보기",h:"지구를 반으로 잘라 봐요",legend:"층의 크기는 실제 비율이에요. 지각만 잘 보이게 두껍게 그렸어요.",
       b:`<p>지구는 양파처럼 층이 있어요. 층을 골라 앞으로 꺼내 보세요.</p>`,
       c:S=>ctl(picks("어느 층을 볼까요?","l",LAY.map(l=>l[0]),S.l))+`<p>${LAY[S.l][5]}</p>`,
       scene:S=>{ const B=LAY.map(([n,r,t],i)=>({id:"lay"+i,x:-r,y:-70+i*15+(i>=S.l?62:0),z:152-r,w:2*r,d:15,h:2*r,...WHEEL,tone:i===S.l&&i===0?"dark":t})); return {B,L:[{id:"nm",x:LAY[S.l][1]*.72,y:B[S.l].y+15,z:152+LAY[S.l][1]*.72,dy:-22,text:LAY[S.l][0],tone:"sun"}],V:[[-150,70,0],[150,-70,302]]}; }},
      {n:"흐르는 맨틀",k:"직접 해보기",h:"뜨거우면 오르고, 식으면 가라앉아요",auto:["flow",16],
       b:`<p>핵 가까이에서 데워진 바위는 조금 가벼워져 올라가고, 위에서 식으면 다시 내려가요. 이 흐름이 <b>대류</b>예요.</p>`,
       c:S=>ctl(range("아래에서 오는 열","heat",S.heat,1,5,1,S.heat,"적게","많이")+playBtn("flow","흐르게 하기",16)),
       r:`맨틀은 단단한 바위인 채로 흘러요. 가라앉는 판이 뒤쪽을 끌어당기는 힘도 아주 커요.`,scene:convect},
      {n:"판의 경계",k:"직접 해보기",h:"판과 판이 만나는 곳",
       b:`<p>땅껍질과 그 바로 밑의 단단한 맨틀은 함께 <b>판</b>이라는 큰 조각들로 나뉘어 있어요. 화산과 지진은 대부분 판의 가장자리에서 일어나요.</p>`,
       c:S=>ctl(picks("만나는 방법","kind",KIND.map(k=>k[0]),S.kind)+`<div style="height:10px"></div>`+range("판을 움직이기","m",S.m,0,100,1,S.m,"처음","많이"))+`<p>${KIND[S.kind][2]}</p>`,scene:edge},
      {n:"얼마나 빠를까",k:"직접 해보기",h:"손톱이 자라는 만큼 움직여요",
       b:`<p>판은 1년에 몇 cm쯤 움직여요. 느려 보여도 1억 년이 쌓이면 바다 하나가 생겨요.</p>`,
       c:S=>ctl(range("1년에 움직이는 거리","v",S.v,1,6,.5,S.v+"cm","느리게","빠르게")+range("지난 시간","yr",S.yr,0,200,10,S.yr===0?"0년":S.yr>=100?`${Math.floor(S.yr/100)}억 ${S.yr%100?S.yr%100*100+"만 ":""}년`:S.yr*100+"만 년","지금","2억 년")),
       r:`대서양은 지금도 해마다 2~3cm쯤 넓어지고 있어요.`,
       scene:S=>{ const g=km(S)/12000*290; return {B:[{id:"sea",x:-250,y:-80,z:0,w:500,d:160,h:14,tone:"acc"},{id:"ca",x:-96-g/2,y:-60,z:16,w:92,d:120,h:32,face:"대륙 가",fs:19},{id:"cb",x:4+g/2,y:-60,z:16,w:92,d:120,h:32,face:"대륙 나",fs:19}],L:[{id:"km",x:0,y:-60,z:60,dy:-34,text:U.num(km(S))+"km",tone:"sun"}],W:g>20?[{p:[[-g/2,0,18],[g/2,0,18]],tone:"sun",over:1}]:[],V:[[-250,80,0],[250,-80,60]]}; }},
      {n:"맞춰 보기",k:"직접 해보기",h:"두 대륙은 원래 한 몸이었어요",legend:"해안선과 산맥을 단순하게 그린 그림이에요.",
       b:`<p>남아메리카의 동쪽과 아프리카의 서쪽은 퍼즐처럼 맞아요. 같은 바위 띠와 같은 화석도 양쪽에서 이어져 나와요.</p>`,
       c:S=>ctl(range("두 대륙 사이","gap",S.gap,0,100,5,S.gap===0?"붙음":S.gap+"%","옛날","지금"))+`<p>${S.gap===0?"노란 바위 띠가 한 줄로 이어졌어요!":"왼쪽 끝까지 밀어 붙여 보세요. 노란 띠는 같은 바위가 나오는 곳이에요."}</p>`,
       scene:S=>{ const g=S.gap*.9, w=CY.map(y=>[coast(y)-2-g,y]), e=CY.map(y=>[coast(y)+2+g,y]), by=[52,66,80], B=[prism("we",[...w,[-112-g,110],[-140-g,20],[-120-g,-110]],{axis:"z",z:0,t:30,top:"남아메리카",ts:18}),prism("ea",[...e,[130+g,110],[150+g,-30],[120+g,-110]],{axis:"z",z:0,t:30,top:"아프리카",ts:20}),
         prism("bw",[...by.map(y=>[coast(y)-4-g,y]),[-100-g,80],[-108-g,52]],{axis:"z",z:31,t:7,tone:"sun"}),prism("be",[...by.map(y=>[coast(y)+4+g,y]),[112+g,80],[116+g,52]],{axis:"z",z:31,t:7,tone:"sun"})]; for(const [i,y] of [-78,-92].entries()) B.push({id:"fw"+i,x:coast(y)-34-g,y,z:31,w:11,d:11,h:8,...CYL,tone:"dark thin"},{id:"fe"+i,x:coast(y)+22+g,y,z:31,w:11,d:11,h:8,...CYL,tone:"dark thin"}); return {B,V:[[-240,110,0],[240,-110,40]]}; }},
      {n:"산의 뿌리",k:"직접 해보기",h:"밀리면 두꺼워지고, 솟아올라요",legend:"땅껍질 35km에서 시작해 계산했어요. 솟은 높이는 4배로 키워 그렸어요.",
       b:`<p>대륙끼리 부딪히면 땅이 접혀 두꺼워져요. 물에 뜬 얼음처럼 <b>위로 조금, 아래로 많이</b> 커져요.</p>`,
       c:S=>ctl(range("옆에서 민 정도","sq",S.sq,0,50,5,S.sq+"%","그대로","반으로"))+`<p>${S.sq===50?"두께가 두 배인 70km가 됐어요. 높이는 5km쯤이에요. 티베트 고원이 이와 비슷해요.":"높은 산일수록 밑에 깊은 뿌리가 있어요."}</p>`,
       scene:S=>{ const k=1.5, w=230*(1-S.sq/100), up=rise(S), top=148, hi=up*k*4, lo=top-(thick(S)-up)*k, z=i=>top+hi*(i%2?1.35:.65), n=6, pt=Array.from({length:n+1},(_,i)=>[-w/2+w*i/n,i===0||i===n?top:z(i)]);
         return {B:[{id:"wall",x:-240,y:-80,z:0,w:480,d:14,h:140,tone:"sun"},{id:"lf",x:-w/2-114,y:-58,z:top-35*k,w:112,d:110,h:35*k,face:"대륙 가",fs:20},{id:"rt",x:w/2+2,y:-58,z:top-35*k,w:112,d:110,h:35*k,face:"대륙 나",fs:20},prism("mid",[...pt,[w/2,top-35*k],[w/2-14,lo],[-w/2+14,lo],[-w/2,top-35*k]],{y:-58,t:110,tone:"acc"})],L:[{id:"h",x:0,y:-3,z:top+hi*1.35,dy:-24,text:`높이 ${up.toFixed(1)}km`,tone:"sun"}],V:[[-232,52,20],[232,-80,200]]}; }}
    ]};
})();

/* ═════════ 2. 화산과 지진 ═════════ */
const L2=(()=>{
  const TYPE=[["묽은 용암","약 50%","넓고 완만해요",46,225,"멀리까지 흘러 방패처럼 납작한 산이 돼요."],["중간","약 60%","높고 뾰족해요",150,150,"용암과 화산재가 번갈아 쌓여 뾰족한 산이 돼요."],["끈적한 용암","70% 이상","작고 볼록해요",84,74,"가스가 못 빠져나가 갇혀 있다가 크게 터질 수 있어요."]];
  const K8=1/(1/3.5-1/6);   // S파와 P파의 시간 차 1초 = 8.4km
  const ST=[[-160,-70],[150,-30],[-60,150]], QK=[[20,30],[-120,40],[70,-140]];
  const dist=(S,i)=>Math.hypot(ST[i][0]-QK[S.q][0],ST[i][1]-QK[S.q][1]);
  const cone=(id,hw,h,z,top=16)=>prism(id,[[-hw,z],[-top,z+h],[top,z+h],[hw,z]],{y:-60,t:90,tone:"dark"});
  function arcs3(S){ const W=[]; for(let i=0;i<S.n;i++){ const r=dist(S,i), tone=["acc","sun","solid"][i]; let run=[]; for(let k=0;k<=120;k++){ const a=k/120*2*Math.PI, x=ST[i][0]+r*Math.cos(a), y=ST[i][1]+r*Math.sin(a); if(Math.abs(x)<215&&Math.abs(y)<195) run.push([x,y,12]); else { if(run.length>1) W.push({p:run,tone,over:1}); run=[]; } } if(run.length>1) W.push({p:run,tone,over:1}); } return W; }
  return {id:"quake",title:"화산과 지진",sub:"땅속에 쌓인 열과 힘이 한꺼번에 나오는 순간을 봐요.",legend:U.SIMPLE,real:"실제로는",
    init:()=>({step:0,m:.25,l:0,ty:0,fr:70,f:20,x:0,shake:0,n:3,hist:[],clk:0,cnt:0,d:1,wave:0,t:0,sp:12,q:0}),
    enter:S=>{ S.m=.25; S.l=0; S.f=20; S.x=0; S.shake=0; S.hist=[]; S.clk=0; S.cnt=0; S.t=0; },
    changed:(S,k)=>{ if(k==="fr"){ S.f=Math.min(S.f,S.fr*.4); S.hist=[]; S.cnt=0; } },
    acts:{rise:(S,dt)=>{ if(S.l>=1){ S.m=.25; S.l=0; } if(S.m<1) S.m=Math.min(1,S.m+dt*.5); else S.l=Math.min(1,S.l+dt*.3); return S.l<1; },
      push:(S,dt)=>{ S.f+=dt*42; S.x+=dt*42; S.shake=Math.max(0,S.shake-dt*1.6); if(S.f>=S.fr){ S.f=S.fr*.3; S.cnt++; S.shake=1; } S.clk+=dt; if(S.clk>.07){ S.clk=0; S.hist=[...S.hist,S.f].slice(-90); } },
      shake:(S,dt)=>{ S.t+=dt; }},
    goals:[["마그마가 올라오는 길",0],["화산 모양이 다른 까닭",1],["지진이 일어나는 원리",2],["규모 1의 차이",3],["지진이 난 곳 찾기",6]],
    hud:S=>[[["마그마",S.l>0?"밖으로 나왔어요":S.m>=1?"꼭대기":"올라오는 중",S.m>=1],["높이",Math.round(S.m*100)+"%",0]],[["모래 성분(이산화규소)",TYPE[S.ty][1],1],["산의 모양",TYPE[S.ty][2],0]],[["쌓인 힘",Math.round(S.f)+" / "+S.fr,S.f>S.fr*.8],["지진",S.cnt+"번",1]],[["에너지",(10**(1.5*S.d)<10?(10**(1.5*S.d)).toFixed(1):U.num(10**(1.5*S.d)))+"배",1],["흔들리는 폭",(10**S.d).toFixed(10**S.d<10?1:0)+"배",0]],[["파동",S.wave?"S파":"P파",1],["빠르기(예시)",S.wave?"1초에 3.5km":"1초에 6km",0]],[["시간 차",S.sp+"초",1],["떨어진 거리",U.num(S.sp*K8)+"km",1]],[["거리를 아는 곳",S.n+"곳",1],["찾은 곳",S.n===3?"한 점!":S.n===2?"두 점 중 하나":"동그라미 위 어딘가",0]]][S.step],
    steps:[
      {n:"화산 속",k:"직접 해보기",h:"마그마는 왜 올라올까요",
       b:`<p>땅속 바위가 녹은 것이 <b>마그마</b>예요. 둘레 바위보다 가벼워서 틈을 따라 올라와요. 위로 갈수록 속에 녹아 있던 가스가 거품이 되어 더 세게 밀어요.</p>`,
       c:S=>ctl(playBtn("rise","마그마 올리기",16)),
       scene:S=>{ const top=62+150, z=44+(top-44)*S.m, B=[{id:"gr",x:-230,y:-60,z:0,w:460,d:90,h:60},cone("co",185,150,61),{id:"ch",x:-85,y:31,z:8,w:170,d:4,h:44,...WHEEL,tone:"bad"},rod("pd",[0,48],[0,top],{width:17,y:31,t:2,tone:""}),rod("pm",[0,40],[0,Math.max(50,z)],{width:13,y:36,t:3,tone:"bad"})];
         if(S.l>0) for(const s of [-1,1]){ const e=.15+S.l*.75; B.push(prism("lv"+s,U.strip([[s*10,top+3],[s*(16+169*e*.5),top-150*e*.5+3],[s*(16+169*e),top-150*e+3]],11),{y:31,t:7,tone:"bad"})); }
         if(S.l>0) for(let k=0;k<6;k++){ const q=(S.l*4+k/6)%1, s=(k%2?1:-1)*(22+k*9); B.push(U.ball("sp"+k,s*q,20,top+12+150*q-165*q*q,5,{tone:"sun thin"})); }
         return {B,V:[[-230,40,0],[230,-60,262]]}; }},
      {n:"산의 모양",k:"직접 해보기",h:"끈적할수록 가파르고, 크게 터지기 쉬워요",
       b:`<p>용암이 꿀처럼 끈적한지, 물처럼 묽은지에 따라 산의 모양과 터지는 방법이 달라요.</p>`,
       c:S=>ctl(picks("용암을 골라 보세요","ty",TYPE.map(t=>t[0]),S.ty))+`<p>${TYPE[S.ty][5]}</p>`,
       r:`하와이의 큰 화산은 묽은 쪽, 일본의 후지산은 뾰족한 쪽이에요.`,
       scene:S=>{ const [,,,h,w]=TYPE[S.ty], top=32+h, B=[{id:"gr",x:-235,y:-70,z:0,w:470,d:120,h:30},cone("co",w,h,31,S.ty===0?24:14),{id:"ch",x:-60,y:51,z:3,w:120,d:3,h:24,...WHEEL,tone:"bad thin"},rod("pm",[0,22],[0,top],{width:11,y:31,t:3,tone:"bad"})];
         if(S.ty===0) for(const s of [-1,1]) B.push(prism("lv"+s,U.strip([[s*16,top+3],[s*200,36]],9),{y:31,t:10,tone:"bad"}));
         if(S.ty===1) B.push(prism("lv1",U.strip([[12,top+2],[90,110]],10),{y:31,t:8,tone:"bad"}),U.cloud("ash",[0,-10,top+46],.9,{tone:"dark"}));
         if(S.ty===2) B.push(U.cloud("ash",[0,-10,top+56],1.5,{tone:"dark"}),...[-1,1].map(s=>U.ball("st"+s,s*88,0,top+34,6,{tone:"bad thin"})));
         return {B,V:[[-235,50,0],[235,-70,250]]}; }},
      {n:"쌓였다 풀리기",k:"직접 해보기",h:"버티다가 한 번에 미끄러져요",auto:["push",16],legend:"용수철과 마찰로 만든 단순한 모형을 실제로 계산해요.",
       b:`<p>판은 쉬지 않고 밀지만, 맞닿은 면은 마찰 때문에 붙어 있어요. 힘이 마찰을 넘는 순간 미끄러지며 땅이 흔들려요. 이게 <b>지진</b>이에요.</p>`,
       c:S=>ctl(range("면의 거친 정도","fr",S.fr,40,100,10,S.fr,"매끈","거침")+playBtn("push","밀기",16))+`<p>${S.fr>=80?"오래 버틴 만큼 한 번에 크게 움직여요.":S.fr<=50?"작은 지진이 자주 일어나요.":"뒤쪽 그래프가 뚝 떨어질 때가 지진이에요."}</p>`,
       scene:S=>{ const bx=30-S.f*1.25, sh=S.shake*7*Math.sin(S.x*1.9), B=[{id:"gd",x:-235,y:-50,z:0,w:470,d:130,h:16},{id:"dr",x:176,y:-40,z:17,w:46,d:80,h:84,tone:"acc"},{id:"bk",x:bx-40+sh,y:-40,z:17,w:88,d:80,h:46,tone:S.shake>.4?"bad":"sun",face:"바위",fs:22},prism("hs",[[0,0],[0,20],[14,34],[28,20],[28,0]].map(([x,z])=>[bx-10+sh*1.6+x,64+z]),{y:-16,t:30,tone:""}),{id:"pn",x:-215,y:-190,z:40,w:430,d:8,h:118}];
         for(let k=0;k<8;k++){ const x=235-((S.x*1.25+k*58)%464); if(x>-228) B.push({id:"sp"+k,x:x-9,y:46,z:17,w:10,d:32,h:3,tone:"dark thin"}); }
         const a=bx+48+sh, z=42, sp=Array.from({length:13},(_,i)=>[a+(176-a)*i/12,0,z+(i===0||i===12?0:i%2?11:-11)]), g=v=>48+v;
         const W=[{p:sp,tone:"solid",over:1},{p:[[-210,-181,g(S.fr)],[210,-181,g(S.fr)]],tone:"mute",over:1}]; if(S.hist.length>1) W.push({p:S.hist.map((v,i)=>[-208+i*4.6,-181,g(v)]),tone:"bad",over:1});
         return {B,W,V:[[-235,80,0],[235,-190,160]]}; }},
      {n:"규모",k:"직접 해보기",h:"규모가 1 크면 에너지는 약 32배",
       b:`<p>규모 숫자는 1씩 커지지만 에너지는 <b>곱하기로</b> 커져요. 네모 상자의 부피가 에너지예요.</p>`,
       c:S=>ctl(range("두 지진의 규모 차이","d",S.d,0,2,.1,S.d.toFixed(1),"같음","2 차이"))+`<p>${S.d>=1.95?"규모가 2 차이 나면 에너지는 1,000배예요.":S.d===0?"같은 크기예요.":"규모 5와 6은 한 칸 차이지만 에너지는 크게 달라요."}</p>`,
       scene:S=>{ const a=15, b=a*10**(S.d/2); return {B:[{id:"sm",x:-150,y:-a/2,z:0,w:a,d:a,h:a,tone:"sun"},{id:"bg",x:-50,y:-b/2,z:0,w:b,d:b,h:b,tone:"bad"}],L:[{id:"p1",x:-142,y:0,z:a,dy:-26,text:"규모 5.0",tone:"mute"},{id:"p2",x:-50+b/2,y:0,z:b,dy:-26,text:"규모 "+(5+S.d).toFixed(1)}],V:[[-165,75,0],[100,-75,150]]}; }},
      {n:"두 가지 파동",k:"직접 해보기",h:"먼저 오는 떨림, 뒤에 오는 떨림",auto:["shake",16],
       b:`<p><b>P파</b>는 앞뒤로 밀고 당기며 빠르게 와요. <b>S파</b>는 옆으로 흔들며 뒤따라오는데, 보통 더 세게 흔들려요.</p>`,
       c:S=>ctl(picks("파동을 골라 보세요","wave",["P파","S파"],S.wave)+`<div style="height:10px"></div>`+playBtn("shake","흔들기",16))+`<p>${S.wave?"노란 바위가 위아래로 움직여요. 파동은 옆으로 나아가요.":"노란 바위가 앞뒤로 움직여요. 촘촘한 곳이 나아가요."}</p>`,
       scene:S=>({B:Array.from({length:13},(_,i)=>{ const ph=i/8*2*Math.PI-S.t*(S.wave?3.5:6)*1.1, q=Math.sin(ph); return {id:"r"+i,x:-228+i*36+(S.wave?0:11*q)*.45,y:-40,z:26+(S.wave?20*q:0),w:25,d:80,h:46,tone:i===6?"sun":"acc"}; }),V:[[-240,40,0],[240,-40,100]]})},
      {n:"거리 재기",k:"직접 해보기",h:"시간 차이로 거리를 알아내요",legend:"P파 1초에 6km, S파 3.5km로 계산한 예시예요.",
       b:`<p>번개와 천둥처럼, 두 파동이 도착한 시간 차가 클수록 지진은 멀리서 났어요.</p>`,
       c:S=>ctl(range("P파와 S파의 시간 차","sp",S.sp,2,40,1,S.sp+"초","가까움","멂"))+`<p>1초 차이마다 8.4km씩, ${S.sp}초면 약 <b>${U.num(S.sp*K8)}km</b>예요.</p>`,
       scene:S=>{ const D=S.sp*K8, X=t=>-215+t*4.1, tp=D/6, ts=D/3.5, pt=[]; for(let i=0;i<=210;i++){ const t=i/2, a=(t<tp?.6:7*Math.exp(-(t-tp)/14))+(t<ts?0:34*Math.exp(-(t-ts)/9)); pt.push([X(t),-131,112+a*Math.sin(i*2.1)]); }
         const x=-190+D/336*350; return {B:[{id:"pn",x:-225,y:-140,z:62,w:450,d:8,h:100},{id:"gd",x:-225,y:20,z:0,w:450,d:90,h:14},{id:"ep",x:-208,y:48,z:15,w:34,d:34,h:8,...CYL,tone:"bad"},{id:"stn",x:x+10,y:46,z:15,w:38,d:38,h:34,tone:"sun"},prism("rf",[[x+6,50],[x+29,70],[x+52,50]],{y:42,t:46,tone:"dark"})],W:[{p:pt,tone:"solid",over:1},{p:[[-172,65,16],[x+6,65,16]],tone:"bad",over:1}],L:[{id:"pp",x:X(tp),y:-131,z:162,dy:-18,text:"P파"},{id:"ps",x:X(ts),y:-131,z:62,dy:20,text:"S파",tone:"bad"}],V:[[-225,110,0],[225,-140,185]]}; }},
      {n:"한 점 찾기",k:"직접 해보기",h:"세 곳에서 재면 한 점이 나와요",legend:"지진이 땅 바로 밑에서 났다고 보고 단순하게 그렸어요.",
       b:`<p>거리만 알면 지진은 동그라미 위 어딘가예요. 재는 곳이 늘면 동그라미가 만나는 곳이 줄어들어요.</p>`,
       c:S=>ctl(range("재는 곳","n",S.n,1,3,1,S.n+"곳","한 곳","세 곳")+picks("지진이 난 곳","q",["가","나","다"],S.q))+`<p>${S.n===3?"세 동그라미가 한 점에서 만났어요. 여기가 진앙이에요.":"재는 곳을 세 곳으로 늘려 보세요."}</p>`,
       scene:S=>({B:[{id:"mp",x:-220,y:-200,z:0,w:440,d:400,h:10},...ST.slice(0,S.n).map(([x,y],i)=>({id:"st"+i,x:x-13,y:y-13,z:11,w:26,d:26,h:30,tone:["acc","sun","dark"][i]})),...(S.n===3?[{id:"ep",x:QK[S.q][0]-11,y:QK[S.q][1]-11,z:11,w:22,d:22,h:10,...CYL,tone:"bad"}]:[])],W:arcs3(S),L:ST.slice(0,S.n).map(([x,y],i)=>({id:"pl"+i,x,y,z:41,dy:-22,text:Math.round(dist(S,i))+"km"}))})}
    ]};
})();

/* ═════════ 3. 날씨가 만들어지는 곳 ═════════ */
const L3=(()=>{
  const dew=(T,h)=>{ const g=Math.log(h/100)+17.62*T/(243.12+T); return 243.12*g/(17.62-g); }, base=S=>125*(S.T-dew(S.T,S.rh));
  const speed=S=>Math.sign(S.dT)*Math.sqrt(9.8*Math.abs(S.dT)/288*200), wind=S=>1.6*S.dp;
  // 가운데로 끌리는 힘 + 휘는 힘 + 마찰. 위에서 볼 때 오른쪽은 (-vy, vx)예요.
  const TRACK=[0,1,-1].map(sg=>Array.from({length:8},(_,k)=>{ const a=k/8*2*Math.PI; let x=215*Math.cos(a), y=215*Math.sin(a), vx=0, vy=0; const p=[[x,y]]; for(let i=0;i<900;i++){ const r=Math.hypot(x,y), dt=.02, ax=-70*x/r+sg*1.1*-vy-.75*vx, ay=-70*y/r+sg*1.1*vx-.75*vy; vx+=ax*dt; vy+=ay*dt; x+=vx*dt; y+=vy*dt; if(i%3===2) p.push([x,y]); if(Math.hypot(x,y)<46) break; } return p; }));
  const foehn=H=>{ const top=H<=1?25-10*H:15-5*(H-1); return [25,top,top+10*H]; };   // 마른 공기 1km에 10℃, 구름 속 5℃
  const ruler=marks=>({B:[{id:"rul",x:-190,y:-120,z:12,w:12,d:12,h:232,tone:"dark"}],L:marks.map(([z,t],i)=>({id:"mk"+i,x:-184,y:-114,z:12+z,dy:0,text:t,tone:"mute"}))});
  const rain=(x,y,z0,z1,n,gap=15)=>Array.from({length:n},(_,i)=>({p:[[x+i*gap,y,z1],[x+i*gap-6,y,z0]],tone:"acc",over:1}));
  function front(S){
    const B=[{id:"gd",x:-240,y:-70,z:0,w:480,d:140,h:12}], W=[], L=[];
    if(S.fk===0){ const f=-70+S.mv*1.9; B.push(prism("cold",[[-240,13],[f,13],[f-8,46],[f-34,86],[f-80,118],[-240,126]],{y:-70,t:120,tone:"acc",face:f>-30?"찬 공기":""}),U.cloud("c1",[f+22,-20,132],1.05,{tone:"dark"}),U.cloud("c2",[f+6,-24,180],1.25,{tone:""})); W.push(...rain(f+6,-12,18,112,4),{p:[[f+60,40,20],[f+34,40,62],[f+22,40,98]],tone:"bad",over:1,arrow:1}); L.push({id:"wm",x:Math.min(190,f+96),y:60,z:20,dy:0,text:"따뜻한 공기",tone:"bad"}); }
    else { const f=-150+S.mv*1.3; B.push(prism("cold",[[f,13],[240,13],[240,20+(240-f)*.3]],{y:-70,t:120,tone:"acc",face:""}),...[0,1,2].map(i=>U.cloud("c"+(i+1),[Math.min(205,f+85+i*72),-24,112+i*26],.85,{tone:i?"":"dark"}))); W.push(...rain(Math.min(160,f+48),-10,34,98,5),{p:[[f-60,40,22],[f-4,40,24],[Math.min(150,f+110),40,66]],tone:"bad",over:1,arrow:1}); L.push({id:"wm",x:Math.max(-190,f-60),y:66,z:16,dy:24,text:"따뜻한 공기",tone:"bad"}); }
    return {B,W,L,V:[[-240,70,0],[240,-70,225]]};
  }
  return {id:"weather",title:"날씨가 만들어지는 곳",sub:"햇볕에 데워진 공기가 구름과 바람과 비가 되는 길을 따라가요.",legend:U.SIMPLE,real:"실제로는",
    init:()=>({step:0,dT:10,z:500,T:28,rh:60,dp:10,t:0,co:1,fk:0,mv:50,H:2.5,p:0}), enter:S=>{ S.z=500; S.t=0; S.p=0; },
    changed:(S,k)=>{ if(k==="dT") S.z=500; if(k==="co") S.t=0; },
    acts:{lift:(S,dt)=>{ if(S.z<=0||S.z>=1000) S.z=500; S.z=Math.max(0,Math.min(1000,S.z+speed(S)*dt*28)); return S.dT!==0&&S.z>0&&S.z<1000; }, blow:(S,dt)=>{ S.t+=dt; }, cross:(S,dt)=>{ if(S.p>=1) S.p=0; S.p=Math.min(1,S.p+dt*.22); return S.p<1; }},
    goals:[["공기가 떠오르는 까닭",0],["구름이 생기는 높이",1],["바람이 부는 방향",3],["찬 공기와 더운 공기의 만남",4],["산 너머가 메마른 까닭",5]],
    hud:S=>{ const [,b,c]=foehn(S.H); return [[["공기 1㎥ 무게",(353/(288+S.dT)).toFixed(2)+"kg",1],["높이",U.num(S.z)+"m",0],["움직임",S.dT===0?"그대로":`1초에 ${Math.abs(speed(S)).toFixed(1)}m ${S.dT>0?"위로":"아래로"}`,0]],[["이슬점",dew(S.T,S.rh).toFixed(0)+"℃",1],["구름 밑 높이",U.num(Math.round(base(S)/10)*10)+"m",1]],[["기압 차이",S.dp+"hPa",1],["바람(예시)",`1초에 ${wind(S).toFixed(0)}m`,1]],[["지구",["돌지 않으면","북반구","남반구"][S.co],1],["도는 방향",["곧장 모여요","시계 반대 방향","시계 방향"][S.co],0]],[["전선",["한랭 전선","온난 전선"][S.fk],1],["비",["좁은 곳에 짧고 세게","넓은 곳에 오래 약하게"][S.fk],0]],[["산 높이",U.num(S.H*1000)+"m",1],["꼭대기",b.toFixed(0)+"℃",0],["산 너머",c.toFixed(0)+"℃",1]]][S.step]; },
    steps:[
      {n:"떠오르는 공기",k:"직접 해보기",h:"더운 공기는 가벼워요",legend:"둘레 공기 15℃를 기준으로 계산했어요. 빠르기는 어림값이에요.",
       b:`<p>공기는 데워지면 부풀어서 같은 크기라도 더 가벼워져요. 그래서 둘레보다 따뜻하면 <b>떠오르고</b>, 차가우면 가라앉아요.</p>`,
       c:S=>ctl(range("둘레보다 따뜻한 정도","dT",S.dT,-10,20,1,(S.dT>0?"+":"")+S.dT+"℃","차갑게","따뜻하게")+playBtn("lift","놓아 보기",16))+`<p>${S.dT===0?"온도가 같으면 제자리에 있어요.":"열기구가 뜨는 것도 같은 원리예요."}</p>`,
       scene:S=>{ const m=ruler([[230,"1,000m"],[115,"500m"]]), z=56+S.z*.19; return {B:[{id:"gd",x:-210,y:-140,z:0,w:420,d:280,h:12,tone:"acc"},...m.B,U.ball("air",20,0,z,38*Math.cbrt((288+S.dT)/288),{tone:S.dT>0?"bad":S.dT<0?"dark":"",face:"공기",fs:24})],L:m.L,W:S.dT?[{p:[[20,60,z-10],[20,60,z-10+Math.sign(S.dT)*(22+Math.abs(S.dT)*1.4)]],tone:"sun",arrow:1,over:1}]:[],V:[[-210,140,0],[210,-140,270]]}; }},
      {n:"구름",k:"직접 해보기",h:"식으면 물방울이 나타나요",legend:"기온과 이슬점 차이 1℃마다 약 125m로 계산한 어림값이에요.",
       b:`<p>공기는 올라가면 부풀며 식어요. 더는 수증기를 품을 수 없는 온도(<b>이슬점</b>)가 되면 작은 물방울이 생겨요. 그 높이가 구름의 밑바닥이에요.</p>`,
       c:S=>ctl(range("땅 위 기온","T",S.T,15,35,1,S.T+"℃","선선함","더움")+range("습도","rh",S.rh,30,95,5,S.rh+"%","건조","촉촉")),
       scene:S=>{ const k=.083, h=base(S)*k, m=ruler([[2000*k,"2,000m"],[1000*k,"1,000m"]]); return {B:[{id:"gd",x:-210,y:-140,z:0,w:420,d:280,h:12,tone:"acc"},...m.B,U.cloud("cl",[60,0,12+h+34],1.9),...[0,1,2].map(i=>U.ball("v"+i,20+i*38,0,16+h*(.14+i*.26),4+i,{tone:"acc thin"}))],L:m.L,W:[{p:[[60,40,14],[60,40,12+h]],tone:"sun",arrow:1,over:1}],V:[[-210,140,0],[210,-140,290]]}; }},
      {n:"바람",k:"직접 해보기",h:"세게 누르는 곳에서 약한 곳으로",auto:["blow",16],
       b:`<p>공기가 세게 누르는 곳이 <b>고기압</b>, 약하게 누르는 곳이 <b>저기압</b>이에요. 공기는 고기압에서 저기압 쪽으로 밀려가고, 그게 바람이에요.</p>`,
       c:S=>ctl(range("기압 차이","dp",S.dp,2,20,2,S.dp+"hPa","작게","크게")+playBtn("blow","바람 불기",16)),
       scene:S=>{ const B=[{id:"gd",x:-240,y:-110,z:0,w:480,d:220,h:12},{id:"hi",x:-226,y:-62,z:13,w:124,d:124,h:50+S.dp*6,...CYL,tone:"acc",face:"고기압"},{id:"lo",x:104,y:-62,z:13,w:124,d:124,h:46,...CYL,face:"저기압"}]; for(let k=0;k<9;k++){ const q=((S.t*wind(S)*.035+k/9)%1), y=[-58,0,58][k%3]; B.push(U.ball("w"+k,-84+q*168,y,30,6,{tone:"sun thin"})); } return {B,V:[[-240,110,0],[240,-110,190]]}; }},
      {n:"소용돌이",k:"직접 해보기",h:"지구가 돌아서 바람이 휘어요",auto:["blow",16],legend:"휘는 힘과 마찰을 넣어 길을 실제로 계산했어요. 크기는 단순하게 줄였어요.",
       b:`<p>저기압으로 모이는 바람은 곧장 가지 못해요. 북반구에서는 <b>오른쪽으로</b> 휘어서 소용돌이가 돼요. 태풍도 이렇게 돌아요.</p>`,
       c:S=>ctl(picks("어디에서 볼까요?","co",["안 돈다면","북반구","남반구"],S.co)+`<div style="height:10px"></div>`+playBtn("blow","바람 불기",16)),
       scene:S=>{ const tr=TRACK[S.co], B=[{id:"lo",x:-34,y:-34,z:0,w:68,d:68,h:26,...CYL,tone:"dark",top:"저",ts:24}]; tr.forEach((p,k)=>{ for(const j of [0,.5]){ const q=p[Math.floor(((S.t*.22+j+k*.07)%1)*(p.length-1))]; B.push(U.ball(`w${k}_${j?1:0}`,q[0],q[1],12,6,{tone:"sun thin"})); } }); return {B,W:tr.map(p=>({p:p.map(([x,y])=>[x,y,2]),tone:"acc"})),V:[[-225,0,0],[225,0,0],[0,225,0],[0,-225,0]]}; }},
      {n:"전선",k:"직접 해보기",h:"찬 공기와 더운 공기가 부딪히면",
       b:`<p>찬 공기는 무거워서 밑으로 파고들고, 따뜻한 공기는 그 위로 올라가요. 올라간 공기가 식으면서 구름과 비가 돼요.</p>`,
       c:S=>ctl(picks("누가 밀고 있나요?","fk",["찬 공기","따뜻한 공기"],S.fk)+`<div style="height:10px"></div>`+range("전선 움직이기","mv",S.mv,0,100,2,S.mv,"왼쪽","오른쪽"))+`<p>${S.fk?"완만하게 타고 올라가 넓고 얇은 구름이 깔려요.":"가파르게 들어 올려 높이 솟은 구름이 생겨요."}</p>`,scene:front},
      {n:"비그늘",k:"직접 해보기",h:"산을 넘으면 덥고 메말라요",legend:"1km에 10℃, 구름 속에서는 5℃씩 식는다고 보고 계산했어요.",
       b:`<p>공기가 높은 산을 오르면 식어서 구름이 되고 비를 뿌려요. 물방울이 생길 때 열이 나와 <b>천천히 식지만</b>, 내려올 때는 눌리면서 <b>빨리 데워져요</b>.</p>`,
       c:S=>ctl(range("산 높이","H",S.H,.5,4,.5,U.num(S.H*1000)+"m","언덕","높은 산")+playBtn("cross","공기 따라가기",16))+`<p>${S.H<=1?"구름이 생기지 않으면 양쪽 온도가 같아요.":`산 너머가 ${(foehn(S.H)[2]-25).toFixed(0)}℃ 더 더워요.`}</p>`,
       scene:S=>{ const k=44, h=S.H*k, [a,b,c]=foehn(S.H), x=-205+S.p*410, zs=Math.max(0,h*(1-Math.abs(x)/140)), B=[{id:"gd",x:-240,y:-80,z:0,w:480,d:160,h:12},prism("mt",[[-140,13],[0,13+h],[140,13]],{y:-70,t:100,tone:"dark"}),...[-222,-198,-174].map((x,i)=>({id:"tr"+i,x,y:-58+i%2*16,z:13,w:15,d:15,h:26,...CYL,tone:"acc thin"})),U.ball("air",x,44,30+zs,13,{tone:x<0?"sun":"bad"})], W=[];
         if(S.H>1){ const z=13+k, xs=-140*(1-1/S.H); B.push(U.cloud("cl",[xs*.62-26,36,z+(h-k)*.5+22],.95,{tone:""})); W.push(...rain(xs*.62-52,37,z+(h-k)*.5-30,z+(h-k)*.5+6,4,14)); }
         return {B,W,L:[{id:"ta",x:-200,y:80,z:0,dy:26,text:a+"℃"},{id:"tb",x:0,y:-20,z:13+h,dy:-26,text:b.toFixed(0)+"℃"},{id:"tc",x:200,y:80,z:0,dy:26,text:c.toFixed(0)+"℃",tone:S.H>1?"bad":""}],V:[[-240,80,0],[240,-80,215]]}; }}
    ]};
})();

/* ═════════ 4. 깊은 바닷속 ═════════ */
const L4=(()=>{
  const atm=d=>1+d*1025*9.80665/101325, Z=d=>246-d*.021, ZONE=[[200,"햇빛이 드는 바다"],[1000,"어스름한 바다"],[4000,"깜깜한 바다"],[6000,"아주 깊은 바다"],[1e5,"바다의 골짜기"]];
  const rho=(T,s)=>1027-.17*(T-10)+.77*(s-35), BAND=[[1030.3,1027.6,"바닥 쪽"],[1027.6,1026,"가운데"],[1026,1022.9,"위쪽"]], level=r=>r>1027.6?0:r>1026?1:2, LIGHT=[["빨강",.35,"bad"],["노랑",.09,"sun"],["파랑",.02,"acc"]];
  const sub=(x,y,z)=>[{id:"sub",x:x-25,y,z:z-11,w:50,d:10,h:22,...WHEEL,tone:"sun"},{id:"tw",x:x-6,y:y+1,z:z+10,w:14,d:8,h:9,tone:"sun"},{id:"wd",x:x+6,y:y+11,z:z-5,w:10,d:2,h:10,...WHEEL,tone:"dark thin"}];
  const loop=(u,[x0,x1,z0,z1])=>{ const w=x1-x0, h=z1-z0, L=2*(w+h); let s=(u%1+1)%1*L; if(s<w) return [x0+s,z1,0]; s-=w; if(s<h) return [x1,z1-s,1]; s-=h; if(s<w) return [x1-s,z0,2]; return [x0,z0+s-w,3]; };
  // 꺾인 길을 따라 u(0~1)만큼 간 자리
  const along=(pt,u)=>{ const L=pt.slice(1).map((q,i)=>Math.hypot(q[0]-pt[i][0],q[1]-pt[i][1])); let s=u*L.reduce((a,b)=>a+b); for(let i=0;i<L.length;i++){ if(s<=L[i]){ const f=s/L[i]; return [pt[i][0]+(pt[i+1][0]-pt[i][0])*f,pt[i][1]+(pt[i+1][1]-pt[i][1])*f]; } s-=L[i]; } return pt.at(-1); };
  return {id:"ocean",title:"깊은 바닷속",sub:"햇빛이 사라지고 물이 누르는 곳까지 내려가 봐요.",legend:U.SIMPLE,real:"실제로는",
    init:()=>({step:0,d:2000,p:100,q:10,T:5,s:35,t:0,fresh:0}), enter:S=>{ S.t=0; }, acts:{flow:(S,dt)=>{ S.t+=dt*(S.step===4&&S.fresh?.35:1); }},
    goals:[["바다 밑의 생김새",0],["깊을수록 세지는 압력",1],["색이 사라지는 순서",2],["물이 가라앉는 까닭",3],["햇빛 없이 사는 생물",5]],
    hud:S=>{ const r=rho(S.T,S.s); return [[["깊이",U.num(S.d)+"m",1],["있는 곳",ZONE.find(z=>S.d<=z[0])[1],0]],[["누르는 압력",U.num(atm(S.p))+"기압",1],["풍선 크기",atm(S.p)<1.05?"그대로":"1/"+U.num(atm(S.p)),1]],[["깊이",S.q+"m",1],["남은 빨강",pct(Math.exp(-LIGHT[0][1]*S.q)),0]],[["물 1㎥ 무게",(Math.round(r*10)/10).toLocaleString("ko-KR")+"kg",1],["가는 곳",BAND[level(r)][2],0]],[["한 바퀴","천 년쯤",0],["흐름",S.fresh?"느려졌어요":"보통",1]],[["솟는 물","350℃ 안팎",1],["둘레 바닷물","2℃ 안팎",0]]][S.step]; },
    steps:[
      {n:"바다의 옆모습",k:"직접 해보기",h:"잠수정을 내려 보내요",legend:"깊이는 실제 비율, 가로 거리는 줄여 그렸어요.",
       b:`<p>바다 밑은 얕은 대륙붕, 가파른 비탈, 넓은 들판, 깊은 골짜기로 이어져요. 평균 깊이는 약 3,700m예요.</p>`,
       c:S=>ctl(range("내려간 깊이","d",S.d,0,10900,100,U.num(S.d)+"m","바다 위","가장 깊은 곳"))+`<p>${S.d>=10500?"세상에서 가장 깊은 곳에 거의 닿았어요.":S.d>8849?"에베레스트산을 넣어도 잠기는 깊이예요.":S.d>1000?"햇빛이 전혀 닿지 않아요.":S.d>200?"파란 빛만 아주 조금 남았어요.":"식물이 자랄 만큼 햇빛이 들어요."}</p>`,
       scene:S=>({B:[{id:"wt",x:-240,y:-80,z:0,w:480,d:14,h:246,tone:"acc"},prism("fl",[[-240,0],[-240,262],[-205,254],[-190,246],[-120,Z(180)],[-60,Z(3500)],[60,Z(4100)],[100,Z(5200)],[128,Z(10900)],[152,Z(10900)],[180,Z(5000)],[240,Z(4000)],[240,0]],{y:-64,t:80,tone:""}),...sub(140,24,Z(S.d))],W:[{p:[[140,30,246],[140,30,Math.min(244,Z(S.d)+20)]],tone:"mute",over:1}],V:[[-240,36,0],[240,-80,270]]})},
      {n:"물의 무게",k:"직접 해보기",h:"10m마다 1기압씩 더 눌러요",legend:"바닷물의 무게로 계산한 값이에요.",
       b:`<p>깊이 들어갈수록 위에 쌓인 물이 무거워요. 손톱만 한 1㎠를 누르는 물기둥과, 공기를 넣은 풍선의 크기를 보세요.</p>`,
       c:S=>ctl(range("깊이","p",S.p,0,1000,10,U.num(S.p)+"m","바다 위","1,000m"))+`<p>1㎠ 위의 물은 <b>${(S.p*.1025).toFixed(S.p<100?1:0)}kg</b>이에요. ${S.p>=200?"잠수정은 이 힘을 견디려고 둥글고 두껍게 만들어요.":""}</p>`,
       scene:S=>{ const r=64/Math.cbrt(atm(S.p)), h=6+S.p*.2; return {B:[{id:"gd",x:-200,y:-90,z:0,w:400,d:180,h:12},{id:"nl",x:-136,y:-26,z:13,w:52,d:52,h:8,tone:"dark"},{id:"cl",x:-130,y:-20,z:22,w:40,d:40,h,tone:"acc"},U.ball("bl",100,0,18+r,r,{tone:"bad"})],L:[{id:"p1",x:-110,y:0,z:22+h,dy:-24,text:"물기둥"},{id:"p2",x:100,y:0,z:18+2*r,dy:-24,text:"풍선"}],V:[[-200,90,0],[200,-90,250]]}; }},
      {n:"빛",k:"직접 해보기",h:"빨간색이 가장 먼저 사라져요",legend:"맑은 바닷물을 가정한 어림 계산이에요.",
       b:`<p>물은 빨간 빛을 가장 잘 삼켜요. 그래서 조금만 내려가도 빨간 물고기는 검게 보이고, 바다는 파랗게 보여요.</p>`,
       c:S=>ctl(range("깊이","q",S.q,0,200,2,S.q+"m","바다 위","200m"))+`<p>${Math.exp(-.35*S.q)<.05?"빨간 물고기가 어둡게 보여요. 숨기에 좋은 색이에요.":"아직 빨간색이 보여요."}</p>`,
       scene:S=>{ const p=LIGHT.map(l=>Math.exp(-l[1]*S.q)), B=LIGHT.map((l,i)=>({id:"li"+i,x:-228+i*154,y:-110,z:0,w:76,d:60,h:6+p[i]*190,tone:l[2],grow:1})), see=p[0]>=.05; return {B:[...B,U.scr("fish",[[-46,0],[-30,15],[-4,23],[22,16],[40,4],[60,20],[56,0],[60,-20],[40,-4],[22,-14],[-4,-20],[-30,-12]],[40,100,44],{tone:see?"bad":"dark"}),U.ball("eye",15,103,38,4,{tone:"thin"})],L:B.map((b,i)=>above(b,`${LIGHT[i][0]} ${pct(p[i])}`)),V:[[-228,110,0],[156,-110,200]]}; }},
      {n:"가라앉는 물",k:"직접 해보기",h:"차갑고 짠 물은 무거워요",legend:"물의 무게는 온도와 소금 양으로 어림 계산했어요.",
       b:`<p>바닷물은 차가울수록, 짤수록 무거워요. 무게가 같은 층을 만날 때까지 가라앉거나 떠올라요.</p>`,
       c:S=>ctl(range("온도","T",S.T,0,25,1,S.T+"℃","차갑게","따뜻하게")+range("소금 (물 1kg에)","s",S.s,33,37,.5,S.s+"g","싱겁게","짜게")),
       scene:S=>{ const r=rho(S.T,S.s), i=level(r), [hi,lo]=BAND[i], z=i*72+26+18*(hi-r)/(hi-lo); return {B:[...[["무거운 물","dark"],["중간 물","acc"],["가벼운 물",""]].map(([t,c],i)=>({id:"wl"+i,x:-200,y:-70,z:i*72,w:400,d:50,h:70,tone:c,face:t,fs:24})),U.ball("wp",...U.near([140,-20,z],4),25,{tone:"sun"})],V:[[-200,50,0],[200,-70,225]]}; }},
      {n:"큰 순환",k:"직접 해보기",h:"바다 전체가 천천히 돌아요",auto:["flow",16],
       b:`<p>따뜻한 물이 극지방으로 흘러가 식으면, 무거워져 깊이 가라앉아요. 깊은 바다를 돌아 다시 올라오기까지 <b>천 년쯤</b> 걸려요.</p>`,
       c:S=>ctl(picks("극지방의 바다","fresh",["평소","얼음이 많이 녹으면"],S.fresh)+`<div style="height:10px"></div>`+playBtn("flow","흐르게 하기",16))+`<p>${S.fresh?"싱거워진 물은 가벼워서 잘 가라앉지 않아요. 순환이 느려질 수 있어요.":"이 흐름이 열과 산소를 바다 깊은 곳까지 날라요."}</p>`,
       scene:S=>{ const B=[{id:"wt",x:-240,y:-70,z:0,w:480,d:20,h:190,tone:""},{id:"bd",x:-240,y:-48,z:0,w:480,d:80,h:16,tone:"dark"},{id:"ice",x:150,y:-70,z:191,w:90,d:70,h:S.fresh?10:30,top:"얼음",ts:20},U.ball("sun",-180,-60,238,24,{tone:"sun"})]; for(let k=0;k<14;k++){ const [x,z,g]=loop(k/14+S.t*.045,[-200,190,44,168]); B.push(U.ball("w"+k,x,-10,z,11,{tone:g===0?(x<40?"bad":"sun"):g===3?"sun":"acc"})); } return {B,V:[[-240,32,0],[240,-70,262]]}; }},
      {n:"뜨거운 샘",k:"직접 해보기",h:"햇빛 없이도 사는 마을",auto:["flow",16],
       b:`<p>바닷물이 틈으로 스며들어 마그마에 데워진 뒤 솟아올라요. 압력이 커서 수백 ℃인데도 끓지 않아요. 세균은 이 물의 <b>화학 물질</b>로 양분을 만들어요.</p>`,
       c:S=>ctl(playBtn("flow","물 흐르게 하기",16))+`<p>관벌레와 조개는 그 세균 덕분에 깜깜한 곳에서도 살아요.</p>`,
       scene:S=>{ const B=[{id:"rk",x:-220,y:-70,z:0,w:440,d:90,h:84},{id:"mg",x:-120,y:21,z:4,w:240,d:4,h:24,...WHEEL,tone:"bad"},prism("cm",[[-34,85],[-14,168],[14,168],[34,85]],{y:-50,t:50,tone:"dark"})];
         for(const [i,x] of [-190,-168,-146,96,118,140,162].entries()) B.push({id:"tw"+i,x,y:-20+(i%2)*14,z:85,w:8,d:8,h:30+i*7%19,...CYL,tone:"thin"},{id:"th"+i,x:x-1,y:-21+(i%2)*14,z:86+30+i*7%19,w:10,d:10,h:9,...CYL,tone:"bad thin"});
         for(const s of [-1,1]) for(let k=0;k<6;k++){ const u=(S.t*.12+k/6+(s>0?.08:0))%1, [x,z]=along([[s*200,84],[s*150,40],[0,34],[0,170]],u); B.push(U.ball(`w${s}_${k}`,x,28,z,7,{tone:(u<.4?"acc":"sun")+" thin"})); }
         for(let k=0;k<4;k++){ const u=(S.t*.3+k/4)%1; B.push(U.ball("sm"+k,Math.sin(u*6+k)*8,-24,182+u*74,9+u*11,{tone:"dark thin"})); }
         return {B,V:[[-220,25,0],[220,-70,275]]}; }}
    ]};
})();

/* ═════════ 5. 태양계와 중력 ═════════ */
const L5=(()=>{
  const PL=[["수성",4879,.387],["금성",12104,.723],["지구",12756,1],["화성",6792,1.524],["목성",142984,5.203],["토성",120536,9.58],["천왕성",51118,19.2],["해왕성",49528,30.07]], DAY=[21,52,80,111,141,172,202,233,264,294,325,355];
  const PSAY=["달보다 조금 큰 가장 작은 행성이에요.","지구와 크기가 거의 같아요.","우리가 사는 곳이에요.","지구의 절반쯤이에요.","가장 커요. 지구를 나란히 11개 놓아야 해요.","얼음과 바위 알갱이로 된 넓은 고리가 있어요.","거의 누운 채로 돌아요.","태양에서 가장 먼 행성이에요."];
  const GM=398600, RE=6371, R0=RE+400, UN=46/RE, LIM=232;
  // 지구 둘레로 쏜 공의 길 (km, 초). 8초마다 속도와 자리를 새로 구해요.
  const shot=v=>{ let x=0,y=R0,vx=v,vy=0,end="orbit"; const p=[[0,R0]], acc=(x,y)=>{ const r=Math.hypot(x,y); return [-GM*x/r**3,-GM*y/r**3]; }; let [ax,ay]=acc(x,y), turn=0, last=Math.atan2(y,x); const dt=8;
    for(let i=1;i<20000;i++){ x+=vx*dt+ax*dt*dt/2; y+=vy*dt+ay*dt*dt/2; const [bx,by]=acc(x,y); vx+=(ax+bx)/2*dt; vy+=(ay+by)/2*dt; ax=bx; ay=by; if(i%12===0) p.push([x,y]); const r=Math.hypot(x,y); if(r<RE){ p.push([x,y]); end="fall"; break; } if(r*UN>LIM){ p.push([x,y]); end="far"; break; } const a=Math.atan2(y,x); let d=a-last; if(d>Math.PI) d-=2*Math.PI; if(d<-Math.PI) d+=2*Math.PI; turn+=d; last=a; if(Math.abs(turn)>=2*Math.PI) break; }
    return {p,end:v*v/2-GM/R0>=0?"escape":end}; };
  const memo={}, path=S=>memo[S.v]||(memo[S.v]=shot(S.v)), SAY={fall:["땅에 떨어져요","아직 느려서 땅에 닿아요."],orbit:["계속 돌아요","떨어지는 만큼 땅도 둥글게 휘어서 영영 닿지 않아요."],far:["멀리 갔다 돌아와요","아주 길쭉하게 돌아요. 그림 밖까지 갔다가 돌아와요."],escape:["영영 떠나요","지구가 계속 당기지만, 너무 빨라서 다시 돌아오지 않아요."]};
  const day=m=>DAY[Math.round(m)-1], decl=m=>-23.44*Math.cos(2*Math.PI*(day(m)+10)/365), rad=Math.PI/180, noon=m=>90-37.5+decl(m);
  // 해 윗부분이 지평선에 걸리는 때까지의 낮 길이 (공기가 빛을 휘는 몫까지 90.833도)
  const light=m=>{ const p=37.5*rad, d=decl(m)*rad; return 24/Math.PI*Math.acos((Math.cos(90.833*rad)-Math.sin(p)*Math.sin(d))/(Math.cos(p)*Math.cos(d))); };
  // 옆에서 본 지구의 밤: right는 해가 오른쪽에 있는 정도, face는 보는 쪽에 있는 정도 (-1~1)
  const dark=(right,face,r)=>{ const s=right>=0?-1:1, a=[], b=[]; for(let i=0;i<=20;i++){ const t=-Math.PI/2+i/20*Math.PI, y=r*Math.sin(t), w=r*Math.cos(t); a.push([s*w,y]); b.push([s*face*w,y]); } return [...a,...b.reverse()]; };
  const phase=d=>d/29.5*2*Math.PI, mname=d=>d<1.2||d>28.3?"삭 (안 보여요)":d<6.9?"초승달":d<7.9?"상현달":d<13.9?"차오르는 달":d<15.6?"보름달":d<21.6?"기우는 달":d<22.6?"하현달":"그믐달";
  const lit=(d,r)=>{ const f=phase(d), c=Math.cos(f), wax=f<Math.PI, a=[], b=[]; for(let i=0;i<=20;i++){ const t=-Math.PI/2+i/20*Math.PI, y=r*Math.sin(t), w=r*Math.cos(t); a.push([wax?w:-w,y]); b.push([wax?c*w:-c*w,y]); } return [...a,...b.reverse()]; };
  const sunMin=S=>{ const m=S.lt*8.317; return m<60?m.toFixed(0)+"분":(m/60).toFixed(1)+"시간"; };
  return {id:"space",title:"태양계와 중력",sub:"떨어지면서도 닿지 않는 법을 알면 행성이 도는 까닭이 보여요.",legend:U.SIMPLE,real:"실제로는",
    init:()=>({step:0,v:9.6,i:0,a:1.5,t:0,p:4,far:5,lt:0,m:6,d:7}), enter:S=>{ S.i=0; S.t=0; S.lt=0; }, changed:(S,k)=>{ if(k==="v") S.i=0; if(k==="far") S.lt=0; },
    acts:{fire:(S,dt)=>{ const {p,end}=path(S); if(S.i>=p.length-1) S.i=0; S.i+=dt*24; if(S.i>=p.length-1){ if(end==="orbit"){ S.i-=p.length-1; return; } S.i=p.length-1; return false; } }, orbit:(S,dt)=>{ S.t+=dt*.25; }, beam:(S,dt)=>{ const a=PL[S.far][2]; if(S.lt>=a) S.lt=0; S.lt=Math.min(a,S.lt+dt*9); return S.lt<a; }, moon:(S,dt)=>{ S.d=(S.d+dt*3.5)%29.5; }},
    goals:[["도는 것은 계속 떨어지는 것",0],["멀수록 느리게 도는 행성",1],["행성의 크기와 거리",3],["계절이 생기는 까닭",4],["달의 모양이 바뀌는 까닭",5]],
    hud:S=>[[["쏜 빠르기",`1초에 ${S.v.toFixed(1)}km`,1],["결과",SAY[path(S).end][0],1]],[["한 바퀴",(S.a**1.5).toFixed(2)+"년",1],["빠르기",`1초에 ${(29.8/Math.sqrt(S.a)).toFixed(0)}km`,0],["지난 시간",S.t.toFixed(1)+"년",0]],[["이름",PL[S.p][0],1],["지름",U.num(PL[S.p][1])+"km",0],["지구와 견주면",(PL[S.p][1]/12756).toFixed(1)+"배",1]],[["태양에서",`${(PL[S.far][2]*1.496).toFixed(1)}억 km`,1],["빛이 간 시간",sunMin(S),1]],[["한낮 해 높이",noon(S.m).toFixed(0)+"도",1],["낮 길이",light(S.m).toFixed(1)+"시간",1],["서울의 계절",["겨울","겨울","봄","봄","봄","여름","여름","여름","가을","가을","가을","겨울"][Math.round(S.m)-1],0]],[["달",mname(S.d),1],["밝은 부분",Math.round((1-Math.cos(phase(S.d)))*50)+"%",0]]][S.step],
    steps:[
      {n:"떨어지며 돌기",k:"직접 해보기",h:"아주 빨리 쏘면 떨어지지 않아요",legend:"높이 400km에서 공기 없이 쏜다고 보고 실제로 계산한 길이에요.",
       b:`<p>중력은 늘 지구 가운데로 당겨요. 옆으로 빨리 쏠수록 멀리 가서 떨어지고, 충분히 빠르면 <b>떨어지면서 계속 돌아요</b>.</p>`,
       c:S=>ctl(range("옆으로 쏘는 빠르기","v",S.v,3,12,.1,S.v.toFixed(1)+"km/초","느리게","빠르게")+playBtn("fire","쏘기",16))+`<p>${SAY[path(S).end][1]}</p>`,
       r:`국제우주정거장도 이 높이쯤에서 1초에 약 7.7km로 돌아요.`,
       scene:S=>{ const {p,end}=path(S), at=[0,0,0], f=([x,y])=>U.flat(x*UN,y*UN,at), i=Math.min(p.length-1,S.i), k=Math.floor(i), n=p[Math.min(p.length-1,k+1)], q=[p[k][0]+(n[0]-p[k][0])*(i-k),p[k][1]+(n[1]-p[k][1])*(i-k)], c=f(q);
         return {B:[U.ball("earth",0,0,0,46,{tone:"acc"}),U.scr("land",[[-26,8],[-8,26],[14,22],[8,4],[18,-12],[2,-28],[-12,-8]],U.near([0,0,0],4),{tone:"sun thin"}),U.ball("sat",...U.near(c,8),7,{tone:"bad"})],W:[{p:p.map(f),tone:end==="fall"?"bad":end==="orbit"?"solid":"sun",over:1}],V:[[-150,60],[170,60],[0,-232],[0,70]].map(([a,b])=>U.flat(a,b,at))}; }},
      {n:"멀수록 느리게",k:"직접 해보기",h:"태양에서 멀면 천천히 돌아요",auto:["orbit",16],legend:"동그란 길로 돈다고 보고 계산한 값이에요. 공의 크기는 실제와 달라요.",
       b:`<p>태양에서 멀수록 당기는 힘이 약해서 느리게 돌아도 돼요. 길도 길어서 한 바퀴가 훨씬 오래 걸려요. 초록 공이 지구예요.</p>`,
       c:S=>ctl(range("빨간 행성의 거리","a",S.a,.4,2,.1,`지구의 ${S.a.toFixed(1)}배`,"가깝게","멀게")+playBtn("orbit","돌리기",16)),
       scene:S=>{ const k=108, go=(a,s)=>{ const t=s-S.t*2*Math.PI/a**1.5; return [a*k*Math.cos(t),a*k*Math.sin(t)]; }, e=go(1,2.4), m=go(S.a,.2); return {B:[U.ball("sun",0,0,26,27,{tone:"sun"}),U.ball("er",e[0],e[1],12,11,{tone:"acc"}),U.ball("my",m[0],m[1],12,11,{tone:"bad"})],W:[{p:U.ring(k),tone:"acc"},{p:U.ring(S.a*k),tone:"bad"}],V:[[220,0,0],[-220,0,0],[0,220,0],[0,-220,0]]}; }},
      {n:"행성 크기",k:"직접 해보기",h:"나란히 놓으면 이만큼 달라요",legend:"여덟 행성의 크기 비율은 실제와 같아요.",
       b:`<p>태양계의 행성은 여덟 개예요. 왼쪽부터 태양에서 가까운 순서예요.</p>`,
       c:S=>ctl(picks("행성을 골라 보세요","p",PL.map(p=>p[0]),S.p))+`<p>${PSAY[S.p]}</p>`,
       scene:S=>{ const k=56/71492, B=[], L=[]; let a=-196; PL.forEach(([n,d],i)=>{ const r=d/2*k; a+=r+(i===5?10:0); const on=i===S.p, x=a/C, z=64-a/(2*C)+(on?20:0)+a*.28; B.push(U.ball("pl"+i,x,0,z,r,{tone:on?"acc":["","sun","acc","bad","sun","sun","",""][i]+(r<6?" thin":""),hit:["p",i]})); if(i===5) B.push(U.scr("rg",Array.from({length:40},(_,j)=>{ const out=j<20, w=out?1.75:1.45, u=(out?j:39-j)/19*Math.PI; return [-w*r*Math.cos(u),-(out?.42:.24)*r*Math.sin(u)]; }),U.near([x,0,z],4),{tone:"dark thin"})); if(on) L.push({id:"nm",x,y:0,z:z+r,dy:-24,text:n,tone:"sun"}); a+=r+11+(i===5?14:0); }); return {B,L,V:[U.flat(-205,-60,[0,0,64]),U.flat(215,130,[0,0,64])]}; }},
      {n:"행성 거리",k:"직접 해보기",h:"태양계는 거의 텅 비어 있어요",legend:"노란 줄이 태양 자리예요. 거리 비율은 실제와 같고, 태양과 행성은 키워 그렸어요.",
       b:`<p>태양을 농구공(24cm)이라고 하면, 지구는 2mm 구슬이고 <b>26m</b> 떨어져 있어요. 빛을 보내 얼마나 먼지 느껴 보세요.</p>`,
       c:S=>ctl(picks("어디까지 보낼까요?","far",PL.map(p=>p[0]),S.far)+`<div style="height:10px"></div>`+playBtn("beam","빛 보내기",16))+`<p>농구공 태양에서 ${PL[S.far][0]}까지는 <b>${U.num(PL[S.far][2]*149.6e6*.24/1391400)}m</b>예요.</p>`,
       scene:S=>{ const X=a=>-205+a*14.4, B=[{id:"tr",x:-240,y:-26,z:0,w:480,d:52,h:8},{id:"org",x:X(0)-2,y:-26,z:9,w:4,d:52,h:3,tone:"sun thin"},U.ball("sun",X(0),52,24,22,{tone:"sun"}),...PL.map(([n,,a],i)=>({id:"dp"+i,x:X(a)-(i===S.far?6:2),y:-8,z:9,w:i===S.far?12:4,d:16,h:i===S.far?34:14,tone:i===S.far?"acc":"dark thin"}))]; return {B,L:[{id:"nm",x:X(PL[S.far][2]),y:0,z:43,dy:-26,text:PL[S.far][0],tone:"sun"}],W:S.lt>0?[{p:[[X(0),20,10],[X(S.lt),20,10]],tone:"bad thick",over:1}]:[],V:[[-240,60,0],[240,-60,80]]}; }},
      {n:"계절",k:"직접 해보기",h:"지구가 기울어서 계절이 생겨요",legend:"서울에서 매달 21일을 계산했어요. 지구는 옆에서 본 모습이라 9월에는 밤인 쪽이 보여요. 크기와 거리는 실제와 달라요.",
       b:`<p>지구의 축은 23.4도 기울어진 채 늘 같은 쪽을 가리켜요. 북쪽이 태양 쪽으로 기울면 해가 높이 뜨고 낮이 길어 <b>여름</b>이 돼요.</p>`,
       c:S=>ctl(range("달","m",S.m,1,12,1,S.m+"월","1월","12월"))+`<p>${S.m===6?"북쪽이 태양을 향해요. 낮이 가장 길어요.":S.m===12?"북쪽이 태양 반대쪽을 향해요. 낮이 가장 짧아요.":S.m===3||S.m===9?"낮과 밤의 길이가 거의 같아요.":"태양과의 거리 때문이 아니에요. 지구는 1월에 태양과 가장 가까워요."}</p>`,
       scene:S=>{ const t=(135-(day(S.m)-172)/365*360)*rad, R=168, x=R*Math.cos(t), y=R*Math.sin(t), right=(y-x)/R/Math.SQRT2, face=-(x+y)/R/Math.SQRT2, z=44, a=23.4*rad, u=[Math.sin(a),Math.cos(a)];
         return {B:[U.ball("sun",0,0,40,34,{tone:"sun"}),U.scr("ax",U.strip([[-u[0]*44,-u[1]*44],[u[0]*44,u[1]*44]],6),U.near([x,y,z],-5),{tone:"dark thin"}),U.ball("er",x,y,z,29,{tone:"acc"}),...(face<.98?[U.scr("nt",dark(right,face,29),U.near([x,y,z],3),{tone:"dark"})]:[]),U.scr("eq",U.strip([[-u[1]*28,u[0]*28],[u[1]*28,-u[0]*28]],3),U.near([x,y,z],6),{tone:"sun thin"})],W:[{p:U.ring(R),tone:"mute"}],L:[{id:"mo",x,y,z:z+48,dy:-24,text:S.m+"월"}],V:[[200,0,0],[-200,0,0],[0,200,0],[0,-200,0],[-120,-120,120]]}; }},
      {n:"달의 모양",k:"직접 해보기",h:"달은 늘 반쪽만 환해요",legend:"같은 달 모양이 돌아오는 29.5일로 계산했어요. 크기와 거리는 실제와 달라요.",
       b:`<p>햇빛을 받는 쪽 절반은 늘 밝아요. 지구에서 <b>그 밝은 절반이 얼마나 보이느냐</b>에 따라 달의 모양이 바뀌어요.</p>`,
       c:S=>ctl(range("지난 날","d",S.d,0,29.5,.5,Math.round(S.d*2)/2+"일째","삭","다시 삭")+playBtn("moon","시간 보내기",16))+`<p>노란 줄은 왼쪽 위에서 오는 햇빛이에요.</p>`,
       scene:S=>{ const R=92, o=[-70,70], t=Math.PI-phase(S.d), x=o[0]+R*Math.cos(t), y=o[1]+R*Math.sin(t), aw=Math.atan2(-.5,C), big=[175,-130,110];
         return {B:[U.ball("er",o[0],o[1],26,24,{tone:"acc"}),U.half("en",...U.near([o[0],o[1],26],3),24,aw,{tone:"dark"}),U.ball("mn",x,y,20,13,{tone:"sun"}),U.half("mk",...U.near([x,y,20],3),13,aw,{tone:"dark"}),U.ball("bd",...big,54,{tone:"dark"}),...(Math.cos(phase(S.d))<.99?[U.scr("bl",lit(S.d,54),U.near(big,4),{tone:"sun"})]:[])],W:[{p:U.ring(R).map(([x,y,z])=>[x+o[0],y+o[1],z]),tone:"mute"},...[-20,70,160].map(v=>({p:[[-250,v,8],[-188,v,8]],tone:"sun",arrow:1}))],L:[{id:"bv",x:big[0],y:big[1],z:big[2]+62,dy:-24,text:"땅에서 본 달"}],V:[[-250,170,0],[-250,-20,0]]}; }}
    ]};
})();

startApp("earth",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
