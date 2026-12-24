"use strict";
/* ═════════ 4장 성당과 다리 ═════════ */
const GOTHIC=(()=>{
  const PI=Math.PI, lab=(id,x,y,z,text,tone="mute",dy=-26)=>({id,x,y,z,dy,text,tone}), arr=(a,b,tone="sun")=>({p:[a,b],tone,arrow:1,over:1}), blk=(id,x,y,z,w,d,h,tone="")=>({id,x,y,z,w,d,h,tone});
  // 이 장의 레슨들이 함께 쓰는 도우미 (전역 이름을 늘리지 않으려고 레슨 상수에 실어 둬요)
  const kit={lab,arr,blk,
    // 첨두 아치 윤곽: 반폭 R, 높이 h. 왼쪽 끝에서 오른쪽 끝까지 2m+1개 점
    pointed(R,h,m=6){ const c=(h*h-R*R)/(2*R), r=R+c, ta=Math.atan2(h,-c), o=[]; for(let i=0;i<=m;i++){ const t=PI+(ta-PI)*i/m; o.push({x:c+r*Math.cos(t),z:r*Math.sin(t),nx:Math.cos(t),nz:Math.sin(t)}); } o[m]={...o[m],nx:0,nz:1}; for(let i=m-1;i>=0;i--) o.push({x:-o[i].x,z:o[i].z,nx:-o[i].nx,nz:o[i].nz}); return o; },
    // 둥근 호(반원 이하) 윤곽: 반폭 R, 높이 h≤R
    seg(R,h,m=6){ const zc=(h*h-R*R)/(2*h), r=h-zc, t0=PI+Math.atan(zc/R), o=[]; for(let i=0;i<=2*m;i++){ const t=t0+(PI-2*t0)*i/(2*m); o.push({x:r*Math.cos(t),z:zc+r*Math.sin(t),nx:Math.cos(t),nz:Math.sin(t)}); } return o; },
    // 윤곽을 cuts(점 번호)로 잘라 쐐기 돌로 만들어요. th는 돌 두께, mv(i)는 돌마다 [옆,아래위,돌림]
    vous(id,S,cuts,th,o={}){ const {cx=0,z0=0,y=0,t=40,tone=()=>"",mv=()=>[0,0,0]}=o; return cuts.slice(1).map((e,i)=>{ const a=S.slice(cuts[i],e+1), [dx,dz,rot]=mv(i), q=(p,k)=>[cx+dx+p.x+p.nx*k,z0+dz+p.z+p.nz*k]; return prism(id+i,[...a.map(p=>q(p,0)),...a.slice().reverse().map(p=>q(p,th))],{axis:"y",y,t,tone:tone(i),rot}); }); },
    // 아치 모양 유리나 구멍: 바닥 높이 z, 윤곽을 닫아 줘요
    pane(id,S,z,hj,y,t,tone){ return prism(id,[[S[0].x,z],[S.at(-1).x,z],...S.slice().reverse().map(p=>[p.x,z+hj+p.z])],{axis:"y",y,t,tone}); }
  };
  const CC=[["둥근 아치",0],["낮은 첨두",.5],["정삼각 첨두",1],["높은 첨두",1.5]];
  const CAT=[["아미앵",1220,1270,"큰 몸체가 약 50년 만에 올라갔어요."],["노트르담",1163,1345,"끝손질까지 대략 180년이 걸렸어요."],["쾰른",1248,1880,"중간에 수백 년을 쉬어서 600년 넘게 걸렸어요."]];
  const FEAT=[["둥근 아치","뾰족한 아치"],["두껍고 낮은 벽","얇고 높은 벽"],["작은 창","큰 색유리 창"],["통으로 덮은 볼트","뼈대 있는 리브볼트"]];
  const barrelT=60, AREA=PI*3*6, RIB=6, DENS=2.5, BARREL=AREA*barrelT/100*DENS;
  const vault=S=>S.vk?(AREA*S.vt/100+RIB)*DENS:BARREL;
  const H=f=>50/f;
  return {id:"gothic",title:"고딕 성당과 첨두 아치",sub:"뾰족한 아치가 돌 지붕을 하늘 높이 올렸어요.",legend:EX,key:"고딕 첨두 아치 뾰족한 아치 리브볼트 스테인드글라스 로마네스크 성당 컴퍼스",kit,
    init:()=>({step:0,p:60,cc:2,vk:1,vt:20,win:40,cat:1,g:1}),
    goals:[["성당이 높아진 까닭",0],["뾰족할수록 덜 밀어요",1],["컴퍼스로 그리기",2],["뼈대 천장",3],["벽 대신 유리",4],["짓는 데 걸린 시간",5],["로마네스크와 고딕",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["보통 집 한 채","약 5m",0],["높은 성당","약 48m",1]];
      if(s===1){ const f=5+4.5*S.p/100; return [["아치 높이",num1(f)+"m",0],["옆으로 미는 힘",num1(H(f))+"톤",1]]; }
      if(s===2){ const c=CC[S.cc][1], h=Math.sqrt(1+2*c); return [["바늘 간격",num1(2*c*5)+"m",0],["높이 ÷ 반폭",h.toFixed(2)+"배",1]]; }
      if(s===3) return [["통 볼트",num(BARREL)+"톤",S.vk?0:1],["리브볼트",num((AREA*S.vt/100+RIB)*DENS)+"톤",S.vk?1:0]];
      if(s===4) return [["창 넓이",num1(42*S.win/100)+"㎡",1],["벽 중 창",Math.round(70*S.win/100)+"%",0]];
      if(s===5){ const c=CAT[S.cat]; return [["걸린 해","약 "+(c[2]-c[1])+"년",1],["이어 일한 세대","약 "+Math.round((c[2]-c[1])/25)+"대",0]]; }
      return [["아치",S.g?"뾰족":"둥근",1],["벽 두께",S.g?"얇음":"두꺼움",0]]; },
    steps:[
      {n:"높이 경쟁",k:"개념",h:"사람들은 더 높고 밝은 성당을 원했어요",legend:"높이는 어림값이에요. 자료마다 조금씩 달라요.",
       b:`<p>중세 유럽 사람들은 하늘에 가까운 성당을 짓고 싶어 했어요. 천장은 높고, 창으로 빛이 가득한 곳이에요.</p><p>12세기 중반 프랑스에서 시작된 이 양식을 <b>고딕</b>이라고 해요.</p>`,
       r:`돌 지붕을 높이 올리려면 새로운 기술이 필요했어요. 그 열쇠가 뾰족한 아치예요.`,
       scene:()=>{ const v=[5,33,42,48], nm=["집 한 채 5m","노트르담 33m","아미앵 42m","보베 48m"], B=chart(v,{sp:110,w:70,d:70,unit:3.2,id:"h",lag:90,tone:i=>i?"acc":"sun"}); return {B,L:B.map((b,i)=>above(b,nm[i],{tone:i?"":"mute",dy:i===2?-100:-26})),V:[[0,0,190]]}; }},
      {n:"뾰족하게",k:"직접 해보기",h:"뾰족할수록 옆으로 덜 밀어요",
       b:`<p>아치는 위의 무게를 받아 땅으로 내려요. 그런데 발이 <b>옆으로도 밀어요</b>. 아치를 뾰족하게 높일수록 이 옆으로 미는 힘이 줄어들어요.</p>`,
       c:S=>{ const f=5+4.5*S.p/100; return ctl(range("아치 모양","p",S.p,0,100,5,S.p?`높이 ${num1(f)}m`:"둥근 아치","둥글게","뾰족하게"))+`<p>${S.p?`높이 ${num1(f)}m이면 옆으로 <b>${num1(H(f))}톤</b>을 밀어요. 둥근 아치보다 ${pct(1-H(f)/10)} 줄었어요.`:"둥근 아치예요. 폭 10m에 높이 5m라서 옆으로 <b>10톤</b>을 밀어요."}</p>`; },
       r:`계산은 (무게 × 폭²) ÷ (8 × 높이)예요. 위에서 고르게 누르는 무게만 따졌고 바람은 빼서 실제 성당보다 단순해요.`,
       scene:S=>{ const R=100, f=5+4.5*S.p/100, h=R*f/5, k=H(f)*7, z0=48, th=22, A=kit.pointed(R,h), st=kit.vous("a",A,[0,2,4,6,8,10,12],th,{z0,y:-30,t:60});
         return {B:[part("pad","gr",0,0,{w:340,d:150,h:8}),blk("pl",-R-th,-30,8,th,60,z0-8),blk("pr",R,-30,8,th,60,z0-8),...st],
           W:[arr([-R-th/2,0,z0+10],[-R-th/2-k,0,z0+10]),arr([R+th/2,0,z0+10],[R+th/2+k,0,z0+10]),arr([-R-th/2,0,z0+72],[-R-th/2,0,z0+22],"mute"),arr([R+th/2,0,z0+72],[R+th/2,0,z0+22],"mute")],
           L:[kit.lab("hh",-R-th/2-k,0,z0+10,`옆으로 ${num1(H(f))}톤`,"sun"),kit.lab("ff",0,0,z0+h+th,`높이 ${num1(f)}m`,"mute"),kit.lab("vv",R+th/2,0,z0+72,"누르는 힘 20톤","mute")],V:[[0,0,230]]}; }},
      {n:"컴퍼스",k:"직접 해보기",h:"컴퍼스를 두 번 돌려 그려요",legend:"폭 10m짜리 아치로 계산한 값이에요.",
       b:`<p>첨두 아치는 <b>컴퍼스를 두 번</b> 돌려 그려요. 왼쪽 반은 오른쪽 점에, 오른쪽 반은 왼쪽 점에 바늘을 꽂아요.</p><p>두 바늘이 멀수록 더 뾰족해져요.</p>`,
       c:S=>{ const c=CC[S.cc][1], h=Math.sqrt(1+2*c); return ctl(picks("바늘 위치","cc",CC.map(x=>x[0]),S.cc))+`<p>바늘 간격 ${num1(2*c*5)}m, 높이는 반폭의 <b>${h.toFixed(2)}배</b>예요. ${["두 바늘이 한 점이라 원의 절반, 둥근 아치예요.","바늘을 조금 벌리면 살짝 뾰족해져요.","바늘이 아치 양 끝에 있어요. 세 점이 정삼각형이 돼요.","바늘이 끝 밖으로 나가요. 가늘고 높은 아치예요."][S.cc]}</p>`; },
       r:`성당마다 쓴 모양은 달랐어요. 정삼각형 모양이 가장 널리 알려졌지만 낮은 것과 높은 것도 많았어요.`,
       scene:S=>{ const R=100, c=CC[S.cc][1]*R, h=Math.sqrt(R*R+2*R*c), z0=48, th=22, A=kit.pointed(R,h), st=kit.vous("a",A,[0,2,4,6,8,10,12],th,{z0,y:-30,t:60,tone:()=>"acc"});
         const L=[kit.lab("hh",0,0,z0+h+th,`높이 ${num1(h/R*5)}m`,"mute")]; if(c){ L.push(kit.lab("n1",c,0,z0,"바늘 ①","sun",34),kit.lab("n2",-c,0,z0,"바늘 ②","sun",34)); } else L.push(kit.lab("n1",0,0,z0,"바늘 ①②","sun",34));
         return {B:[part("pad","gr",0,0,{w:340,d:150,h:8}),blk("pl",-R-th,-30,8,th,60,z0-8),blk("pr",R,-30,8,th,60,z0-8),...st,blk("c1",c-5,-6,z0,10,12,10,"sun"),blk("c2",-c-5,-6,z0,10,12,10,"sun")],
           W:[[[c,-6,z0+5],[-R,-6,z0+5]],[[c,-6,z0+5],[0,-6,z0+h]],[[-c,-6,z0+5],[R,-6,z0+5]],[[-c,-6,z0+5],[0,-6,z0+h]]],L,V:[[0,0,230]]}; }},
      {n:"뼈대 천장",k:"직접 해보기",h:"뼈대로 받치면 천장이 가벼워요",legend:"정사각 6m 칸, 돌 1㎥를 2.5톤으로 어림했어요.",
       b:`<p>예전에는 통째로 두꺼운 돌 터널로 지붕을 덮었어요. 고딕은 교차하는 돌 뼈대, <b>리브</b>를 먼저 세우고 사이를 얇은 판으로 메웠어요.</p>`,
       c:S=>ctl(picks("천장 방식","vk",["통 볼트","리브볼트"],S.vk)+(S.vk?range("뼈대 사이 판의 두께","vt",S.vt,10,40,5,S.vt+"cm","얇게","두껍게"):""))+`<p>${S.vk?`판 ${S.vt}cm에 뼈대를 더해 <b>${num(vault(S))}톤</b>이에요. 통 볼트(${num(BARREL)}톤)의 ${pct(vault(S)/BARREL)}만 써요.`:`60cm 두께로 통째 덮으면 <b>${num(vault(S))}톤</b>이에요. 무게가 아래 기둥과 벽에 모두 실려요.`}</p>`,
       r:`뼈대를 먼저 세우면 판을 얹을 틀도 적게 들어요. 가벼워진 만큼 벽이 받을 짐도 줄어요.`,
       scene:S=>{ const R=60, z0=88, cols=[[-R,-R],[R-14,-R],[-R,R-14],[R-14,R-14]].map(([x,y],i)=>blk("cl"+i,x,y,8,14,14,z0-8)), g=part("pad","gr",0,0,{w:200,d:200,h:8}), wt=[vault({vk:0,vt:60}),vault(S)], bars=[0,1].map(i=>part("bar","wb"+i,160+i*130,0,{w:44,d:44,h:Math.max(6,wt[i]*1.2),m:i===S.vk?"sun":"steel",grow:1})), B=[g,...cols];
         if(!S.vk) B.push(...kit.vous("t",kit.seg(R,R),[0,2,4,6,8,10,12],12,{z0,y:-R,t:2*R,tone:()=>""}));
         else { for(const [i,y] of [[0,-R],[1,R-12]]) B.push(...kit.vous("r"+i,kit.seg(R,R),[0,3,6,9,12],12,{z0,y,t:12,tone:()=>"acc"})); for(const [j,sg] of [[0,1],[1,-1]]) for(let i=0;i<=10;i++){ const s=-1+i/5, x=R*s*.93, zz=R*Math.sqrt(Math.max(0,1-s*s)); B.push(blk(`d${j}_${i}`,x-6,sg*x-6,z0+zz,12,12,10,"sun")); } }
         return {B,L:[kit.lab("b0",160,0,wt[0]*1.2,`통 ${num(wt[0])}톤`,S.vk?"mute":"sun"),kit.lab("b1",290,0,wt[1]*1.2,`리브 ${num(wt[1])}톤`,S.vk?"sun":"mute",-70)],V:[[0,0,200]]}; }},
      {n:"유리 벽",k:"직접 해보기",h:"벽이 가벼워지니 창을 크게 내요",legend:"한 칸은 폭 6m, 벽 높이 10m, 창 높이 7m로 계산했어요.",
       b:`<p>두꺼운 벽이 지붕을 받치면 창을 크게 낼 수 없어요. 고딕은 지붕 무게를 <b>기둥과 바깥 버팀</b>이 받아서, 벽을 창으로 채울 수 있었어요.</p>`,
       c:S=>ctl(range("기둥 사이에서 창이 차지하는 폭","win",S.win,10,80,5,S.win+"%","좁게","넓게"))+`<p>창은 ${num1(42*S.win/100)}㎡로 벽의 <b>${Math.round(70*S.win/100)}%</b>예요. ${S.win>=60?"남은 돌기둥이 가늘어서 바깥에서 받쳐 줘야 해요.":"아직은 돌벽이 많이 남아 있어요."}</p>`,
       r:`색유리 조각을 납 띠로 이어 붙인 것이 스테인드글라스예요. 성경 이야기를 빛으로 보여 줬다고 해요.`,
       scene:S=>{ const r=S.win/100, Rw=r*48, ah=Math.min(Rw*1.4,70), hj=112-ah, G=kit.pointed(Rw,ah,4);
         return {B:[part("pad","gr",0,0,{w:150,d:80,h:8}),blk("ws",-48,-7,8,96,14,10),blk("wl",-48,-7,18,48-Rw,14,112),blk("wr",Rw,-7,18,48-Rw,14,112),blk("wt",-48,-7,130,96,14,30),kit.pane("gl",G,18,hj,-3,6,"sun"),blk("mu",-2,-3,18,4,6,Math.max(10,hj+ah*.55),"")],
           L:[kit.lab("w0",0,0,168,`창 ${num1(42*r)}㎡`,"sun")],V:[[0,0,190]]}; }},
      {n:"걸린 해",k:"직접 해보기",h:"성당은 몇 세대에 걸쳐 지었어요",legend:"연도는 어림값이에요. 자료마다 조금씩 달라요.",
       b:`<p>큰 성당은 한 사람의 평생으로 끝나지 않았어요. 아들과 손자가 이어서 쌓았어요.</p>`,
       c:S=>{ const c=CAT[S.cat], y=c[2]-c[1]; return ctl(picks("어느 성당일까요?","cat",CAT.map(x=>x[0]),S.cat))+`<p>${c[1]}년 무렵 시작해 ${c[2]}년 무렵까지, 약 <b>${y}년</b>이에요. 한 세대를 25년으로 보면 약 ${Math.round(y/25)}세대가 이어 일한 셈이에요. ${c[3]}</p>`; },
       scene:S=>{ const v=CAT.map(c=>c[2]-c[1]), B=chart(v,{sp:130,w:80,d:80,unit:.27,id:"y",lag:90,tone:i=>i===S.cat?"sun":"acc"}); return {B,L:B.map((b,i)=>above(b,`${CAT[i][0]} ${v[i]}년`,{tone:i===S.cat?"":"mute"})),V:[[0,0,200]]}; }},
      {n:"두 양식",k:"직접 해보기",h:"로마네스크와 고딕을 견줘 봐요",legend:"모양을 알아보기 쉽게 단순하게 그렸어요.",
       b:`<p>고딕 이전의 <b>로마네스크</b> 성당은 둥근 아치에 두꺼운 벽이었어요. 둘을 나란히 놓고 달라진 점을 찾아 봐요.</p>`,
       c:S=>ctl(picks("양식","g",["로마네스크","고딕"],S.g))+`<p><b>${["로마네스크","고딕"][S.g]}</b>: ${FEAT.map(f=>f[S.g]).join(" · ")}</p><p>${S.g?"뾰족한 아치와 바깥 버팀이 있어서 벽이 얇아져도 서 있어요.":"옆으로 미는 힘을 두꺼운 벽이 몸으로 막아요."}</p>`,
       r:`둘은 뚜렷이 갈리기만 한 것은 아니에요. 중간 모양의 성당도 많아요.`,
       scene:S=>{ const g=S.g, R=50, h=g?95:50, tw=g?14:36, z0=70, th=g?12:20, A=kit.pointed(R,h,4), W=kit.pointed(g?30:13,g?66:13,4), st=kit.vous("a",A,[0,2,4,6,8],th,{z0,y:-20,t:40,tone:()=>g?"acc":""});
         return {B:[part("pad","gr",0,0,{w:260,d:120,h:8}),blk("pl",-R-tw,-20,8,tw,40,z0-8),blk("pr",R,-20,8,tw,40,z0-8),blk("wf",-R,-6,8,2*R,12,z0-8),...st,kit.pane("gl",W,g?z0:z0,g?10:12,-6,12,"sun")],
           L:[kit.lab("t0",0,0,z0+h+th,g?"얇은 벽 · 뾰족한 아치":"두꺼운 벽 · 둥근 아치","mute")],V:[[0,0,z0+h+th+30],[-R-60,0,0],[R+60,0,0]]}; }}
    ]};
})();

const FLYBUT=(()=>{
  const K=GOTHIC.kit, {arr,blk,lab}=K, PI=Math.PI;
  const TMAX=2.5*1.5*30*1.5/(2*27), HP=30, BAY=5, CAP=30;
  // 버팀 아치: 벽(높은 쪽)에서 버팀벽(낮은 쪽)으로 내려가는 돌 팔
  const flyer=(id,s,tone,drop=0)=>{ const a=[s*86,132], b=[s*130,102], S=[]; for(let i=0;i<=5;i++){ const t=i/5, dx=b[0]-a[0], dz=b[1]-a[1]+10*PI*Math.cos(PI*t), L=Math.hypot(dx,dz); let nx=-dz/L, nz=dx/L; if(nz<0){ nx=-nx; nz=-nz; } S.push({x:a[0]+dx*t,z:a[1]+(b[1]-a[1])*t+10*Math.sin(PI*t),nx,nz}); } return K.vous(id,S,[0,1,2,3,4,5],10,{y:-8,t:16,tone:()=>tone,mv:()=>[0,-drop,0]}); };
  // 성당 가운데를 가로로 자른 모양
  const nave=(o={})=>{ const {lean=0,prot=0,fly=1,pin=1,pier=1,P=48,spread=0,drop=0,tv="",tw="",tf="",tp="",tn=""}=o, B=[part("pad","gr",0,0,{w:400,d:120,h:8})];
    for(const s of [-1,1]){ const k=s>0?"r":"l";
      B.push(prism(k+"w",[[s*70,8],[s*86,8],[s*86,140],[s*70,140]],{axis:"y",y:-24,t:48,tone:tw,rot:-s*lean}));
      if(pier){ B.push(prism(k+"p",[[s*130,8],[s*160,8],[s*160,100],[s*130,100]],{axis:"y",y:-12,t:24,tone:tp,rot:-s*prot})); if(pin&&P>0) B.push(blk(k+"n",Math.min(s*133,s*157),-9,100,24,18,P,tn)); }
      if(fly) B.push(...flyer(k+"f",s,tf,drop)); }
    B.push(...K.vous("v",K.pointed(70,100,6),[0,2,4,6,8,10,12],12,{z0:118,y:-24,t:48,tone:()=>tv,mv:i=>[(i<3?-1:1)*spread,-spread*.6,0]})); return B; };
  const PATH=[[0,0,214],[60,0,152],[86,0,130],[120,0,112],[145,0,60],[145,0,8]];
  const PN=["천장 무게","볼트 발","벽 위","버팀 아치","버팀벽","땅"];
  const eOf=P=>30*15/(300+P);
  const RM=["모두 있어요","버팀 아치를 뺐어요","돌탑을 뺐어요","버팀벽을 뺐어요"];
  const PT=[["버팀 아치","벽이 미는 힘을 받아 버팀벽으로 건네요."],["돌탑(피너클)","버팀벽을 위에서 눌러 힘의 길을 안쪽에 가둬요."],["버팀벽","건네받은 힘을 땅으로 내려요. 성당 밖에 세워요."],["리브볼트 천장","가벼운 뼈대 천장이라 벽이 받을 짐이 줄어요."]];
  return {id:"flybut",title:"플라잉 버트레스",sub:"벽 밖에서 팔을 뻗어 높은 벽이 밀리지 않게 받쳐요.",legend:EX,key:"플라잉 버트레스 버팀벽 피너클 돌탑 보베 성당 힘의 길",
    init:()=>({step:0,t:5,pin:0,rm:0,pa:0,al:30,bw:8,pt:0}),
    goals:[["높은 벽은 밀려요",0],["바깥에서 받치기",1],["돌탑이 눌러 주는 힘",2],["빼면 어떻게 될까",3],["힘이 땅까지 가는 길",4],["버팀 아치의 각도",5],["무너진 성당과 고치기",6],["부품마다 하는 일",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["천장이 미는 힘",num1(S.t)+"톤",1],["벽이 버티는 한계",num1(TMAX)+"톤",0]];
      if(s===1) return [["받치는 부품","3가지",1]];
      if(s===2){ const e=eOf(S.pin*10); return [["힘의 길이 벗어남",num1(e)+"m",e>1.25?1:0],["밑면 절반",num1(1.25)+"m",0]]; }
      if(s===3) return [["상태",RM[S.rm],1]];
      if(s===4) return [["지나는 곳",PN[S.pa],1]];
      if(s===5){ const a=S.al*PI/180; return [["버팀 아치가 받는 힘",num1(HP/Math.cos(a))+"톤",1],["기둥을 누르는 힘",num1(HP*Math.tan(a))+"톤",0]]; }
      if(s===6) return [["기둥 하나가 받는 힘",num(BAY*S.bw)+"톤",BAY*S.bw>CAP?1:0],["한계",CAP+"톤",0]];
      return [["고른 부품",PT[S.pt][0],1]]; },
    steps:[
      {n:"밀리는 벽",k:"직접 해보기",h:"높은 벽은 위에서 옆으로 밀려요",legend:"벽 높이 30m, 두께 1.5m, 돌 1㎥를 2.5톤으로 어림했어요.",
       b:`<p>높은 벽 위에 돌 천장이 얹히면, 천장 발이 벽 윗부분을 <b>옆으로 밀어요</b>. 벽은 자기 무게로 버티지만 한계가 있어요.</p>`,
       c:S=>ctl(range("천장이 미는 힘","t",S.t,0,8,.5,num1(S.t)+"톤","약하게","세게"))+`<p>벽만으로는 길이 1m당 <b>${num1(TMAX)}톤</b>까지 버텨요. ${S.t>TMAX?`지금은 ${num1(S.t)}톤이라 벽이 바깥으로 기울어요.`:"지금은 버텨요."}</p>`,
       r:`벽을 두껍게 하면 버티지만 창을 낼 수 없어요. 그래서 바깥에서 받치는 방법을 찾았어요.`,
       scene:S=>{ const bad=S.t>TMAX, lean=bad?Math.min(.3,(S.t-TMAX)*.07):0, ar=[-1,1].map(s=>arr([s*78,0,130],[s*(78+S.t*9),0,130],bad?"bad":"sun")); return {B:nave({fly:0,pier:0,lean,spread:lean*45,tw:bad?"bad":""}),W:ar,L:[lab("t0",96+S.t*9,0,130,`옆으로 ${num1(S.t)}톤`,bad?"bad":"sun"),lab("t1",0,0,225,bad?"벽이 기울어요":"벽이 버텨요",bad?"bad":"ok")],V:[[0,0,230]]}; }},
      {n:"바깥에서",k:"개념",h:"바깥 기둥과 아치 팔로 받쳐요",
       b:`<p>벽 밖에 따로 기둥인 <b>버팀벽</b>을 세워요. 아치 모양의 돌 팔, <b>플라잉 버트레스</b>로 벽과 버팀벽을 이어요.</p><p>팔이 공중에 떠 있는 것 같아 ‘나는’ 버팀이라 불러요.</p>`,
       r:`벽 안에 있던 버팀을 밖으로 옮긴 덕에 성당 안은 넓고 환해졌어요.`,
       scene:()=>({B:nave(),L:[lab("a",108,0,128,"버팀 아치","sun"),lab("b",145,0,50,"버팀벽","mute",-18),lab("c",-86,0,60,"벽","mute",-18),lab("d",0,0,225,"돌 천장","mute")],V:[[0,0,230]]})},
      {n:"돌탑",k:"직접 해보기",h:"돌탑이 눌러 주면 기둥이 서요",legend:"기둥 2.5m 네모, 높이 20m, 15m 높이에 30톤이 미는 경우로 계산했어요.",
       b:`<p>버팀벽 위의 뾰족한 돌탑, <b>피너클</b>은 장식만이 아니에요. 무게로 힘의 길을 <b>아래로 눌러</b> 기둥 안쪽에 가둬요.</p>`,
       c:S=>{ const e=eOf(S.pin*10), bad=e>1.25; return ctl(range("돌탑 무게","pin",S.pin,0,20,1,S.pin*10+"톤","없음","무겁게"))+`<p>힘의 길이 기둥 가운데에서 <b>${num1(e)}m</b> 벗어나 내려가요. 밑면 절반은 1.25m예요. ${bad?"밖으로 나가서 기둥이 기울어요.":"안에 들어와서 기둥이 서 있어요."}</p>`; },
       r:`기둥 자체 무게는 300톤으로 봤어요. 돌탑이 60톤쯤이면 겨우 서고, 더 무거우면 여유가 생겨요.`,
       scene:S=>{ const P=S.pin*10, e=eOf(P), bad=e>1.25, ph=P/15.6*12, cx=0;
         return {B:[part("pad","gr",0,0,{w:140,d:100,h:8}),blk("pi",-15,-15,8,30,30,240),...(P?[blk("pn",-12,-12,248,24,24,ph,"sun")]:[]),blk("fl",-70,-8,170,55,16,18)],
           W:[arr([-55,0,188],[-16,0,188],"sun"),{p:[[cx,0,188],[cx+e*12,0,8]],tone:bad?"bad":"acc",arrow:1,over:1}],
           L:[lab("p0",0,0,248+ph,P?`돌탑 ${P}톤`:"돌탑 없음",P?"sun":"mute"),lab("p1",e*12,0,8,bad?"밑면 밖":"밑면 안",bad?"bad":"ok",28)],V:[[0,0,300]]}; }},
      {n:"빼 보기",k:"직접 해보기",h:"하나를 빼면 어떻게 될까요?",
       b:`<p>성당은 부품이 서로 힘을 건네며 서 있어요. 하나를 빼면 그다음 부품이 짐을 모두 떠안아요.</p>`,
       c:S=>ctl(picks("무엇을 뺄까요?","rm",RM,S.rm))+`<p>${["모든 부품이 제 일을 해서 안정돼요.","벽을 받쳐 줄 것이 없어요. 벽이 바깥으로 기울고 천장 발이 벌어져요.","버팀 아치는 있지만 기둥이 눌리지 않아 기둥 윗부분이 바깥으로 기울어요.","팔을 받칠 곳이 없어서 아치가 떨어지고 벽도 밀려요."][S.rm]}</p>`,
       r:`실제로 옛 성당들은 한 부분이 약해지면 쇠 띠와 버팀을 더해 고쳤어요.`,
       scene:S=>{ const m=S.rm, o=[{},{fly:0,lean:.2,spread:9,tw:"bad",tv:"bad"},{pin:0,tp:"bad",prot:.14},{pier:0,drop:12,lean:.12,spread:5,tf:"bad",tw:"bad"}][m]; return {B:nave(o),L:[lab("s0",0,0,225,RM[m],m?"bad":"ok")],V:[[0,0,230]]}; }},
      {n:"힘의 길",k:"직접 해보기",h:"지붕에서 땅까지 따라가 봐요",
       b:`<p>힘은 지붕에서 땅까지 한 줄로 이어져요. 그 길을 슬라이더로 따라가면서, 각 부품이 어떻게 받아 건네는지 봐요.</p>`,
       c:S=>ctl(range("어디까지 왔을까요?","pa",S.pa,0,5,1,PN[S.pa],"지붕","땅"))+`<p>${["돌 지붕과 천장의 무게가 아래로 눌러요.","볼트 발에서 힘이 아래와 옆으로 갈라져요.","벽 위쪽이 옆으로 밀려요. 벽만으로는 못 버텨요.","버팀 아치가 그 힘을 바깥으로 비스듬히 건네요.","버팀벽이 받아서 아래로 내려요. 돌탑이 눌러 줘요.","땅이 받아요. 힘이 끊기지 않고 이어졌어요."][S.pa]}</p>`,
       r:`힘의 길이 어디서든 끊기면 그 곳이 무너지는 첫 자리예요.`,
       scene:S=>{ const p=S.pa, h="sun", o={tv:p>=1?h:"",tw:p>=2?h:"",tf:p>=3?h:"",tp:p>=4?h:"",tn:p>=4?h:""}, B=nave(o), pts=PATH.slice(0,p+1); return {B,W:p?[{p:pts,tone:"acc",arrow:1,over:1,flow:go2(1.6,"sun",3)}]:[],L:[lab("c0",PATH[p][0],0,PATH[p][2],PN[p],"sun",-30)],V:[[0,0,230]]}; }},
      {n:"각도",k:"직접 해보기",h:"팔이 가파를수록 힘이 세져요",legend:"벽이 미는 힘 30톤을 받는 경우로 계산했어요.",
       b:`<p>벽이 미는 30톤을 버팀 아치가 비스듬히 받아요. 가파르게 세울수록 아치 속 힘은 커져요. 그 대신 기둥을 <b>아래로 누르는 힘</b>도 늘어요.</p>`,
       c:S=>{ const a=S.al*PI/180; return ctl(range("버팀 아치의 기울기","al",S.al,15,60,5,S.al+"도","완만","가파름"))+`<p>아치 속 힘 ${num1(HP/Math.cos(a))}톤, 기둥을 누르는 힘 <b>${num1(HP*Math.tan(a))}톤</b>이에요. ${S.al>=50?"힘이 훨씬 커서 돌이 더 굵어야 해요.":S.al<=20?"받는 힘은 작지만 기둥을 누르는 힘이 적어요.":"둘 사이에서 균형을 잡아요."}</p>`; },
       r:`성당마다 팔을 두세 단으로 걸어 윗단은 천장 발을, 아랫단은 바람을 받게 했어요.`,
       scene:S=>{ const a=S.al*PI/180, wz=104+50*Math.tan(a), F=HP/Math.cos(a), V=HP*Math.tan(a);
         return {B:[part("pad","gr",0,0,{w:220,d:100,h:8}),blk("wl",-100,-24,8,30,48,200),blk("pi",-20,-12,8,30,24,96),rod("fs",[-70,wz],[-20,104],{width:14,y:-8,t:16,tone:"acc"})],
           W:[arr([-70,0,wz+16],[-20,0,120],"sun"),arr([-5,0,112+V*3],[-5,0,114],"mute")],L:[lab("f0",-70,0,wz+22,`아치 속 ${num1(F)}톤`,"sun"),lab("v0",40,0,50,`누르는 힘 ${num1(V)}톤`,"mute",0)],V:[[0,0,260]]}; }},
      {n:"보베 성당",k:"직접 해보기",h:"너무 멀리 띄우면 무너져요",legend:"한 칸 1m당 5톤이 미는 경우로 계산했어요.",
       b:`<p>프랑스 보베 성당은 약 48m 높이를 노렸어요. 1284년에 천장 일부가 무너졌다고 알려져 있어요. 기둥 간격을 줄여 다시 지었어요.</p>`,
       c:S=>{ const t=BAY*S.bw; return ctl(range("버팀벽 기둥 사이","bw",S.bw,3,12,1,S.bw+"m","촘촘히","멀리"))+`<p>기둥 하나가 천장 옆힘 <b>${num(t)}톤</b>을 받아요. ${t>CAP?"한계 30톤을 넘어서 기둥이 버티지 못해요.":"한계 30톤 안이라 버텨요."}</p>`; },
       r:`간격을 반으로 줄이면 기둥은 두 배로 늘지만 하나가 받는 힘은 반이에요. 보베도 비슷하게 고쳤다고 해요.`,
       scene:S=>{ const t=BAY*S.bw, bad=t>CAP, n=Math.floor(24/S.bw)+1, B=[part("pad","gr",40,0,{w:240,d:300,h:8}),blk("wl",-14,-130,8,24,260,110)], W=[], L=[];
         for(let i=0;i<n;i++){ const y=-120+i*(240/(n-1||1)); B.push(blk("p"+i,34,y-10,8,24,20,84,bad?"bad":"acc"),blk("a"+i,10,y-6,70,24,12,10,"")); W.push(arr([48,y,95],[48+t*1.4,y,95],bad?"bad":"sun")); }
         return {B,W,L:[lab("t0",48+t*1.4,0,95,`한 기둥 ${num(t)}톤`,bad?"bad":"sun")],V:[[0,0,150]]}; }},
      {n:"부품 이름",k:"직접 해보기",h:"부품마다 맡은 일을 알아봐요",
       b:`<p>고딕 성당은 뼈대 천장, 얇은 벽, 버팀 아치, 버팀벽, 돌탑이 한 팀이에요. 부품을 골라 하는 일을 봐요.</p>`,
       c:S=>ctl(picks("부품","pt",PT.map(p=>p[0]),S.pt))+`<p><b>${PT[S.pt][0]}</b>: ${PT[S.pt][1]}</p>`,
       r:`아치와 돔의 기본은 ancient 앱에서 배워요. 현대 건물이 힘을 나누는 법은 build 앱으로 이어져요.`,
       scene:S=>{ const p=S.pt, h="sun", o={tf:p===0?h:"",tn:p===1?h:"",tp:p===2?h:"",tv:p===3?h:""}; return {B:nave(o),L:[lab("n0",[108,145,145,0][p],0,[128,150,60,225][p],PT[p][0],"sun")],V:[[0,0,230]]}; }}
    ]};
})();

const CATENARY=(()=>{
  const K=GOTHIC.kit, {arr,blk,lab}=K, cosh=Math.cosh, W10=10;
  // 줄 길이 L이 폭 s에 걸릴 때의 모양 상수 a (클수록 팽팽해요)
  const solveA=(s,L)=>{ let lo=.01, hi=1e5; for(let i=0;i<90;i++){ const a=Math.sqrt(lo*hi); (2*a*Math.sinh(s/(2*a))>L)?lo=a:hi=a; } return Math.sqrt(lo*hi); };
  const sagOf=(a,s)=>a*(cosh(s/(2*a))-1);
  // 폭 s에 처짐 h인 줄의 모양 상수
  const solveS=(s,h)=>{ let lo=.01, hi=1e5; for(let i=0;i<90;i++){ const a=Math.sqrt(lo*hi); (a*(cosh(s/(2*a))-1)>h)?lo=a:hi=a; } return Math.sqrt(lo*hi); };
  const depth=(a,s,x)=>a*(cosh(s/(2*a))-cosh(x/a));
  const beads=(id,pts,tone,sz=10)=>pts.map(([x,z],i)=>blk(id+i,x-sz/2,-sz/2,z-sz/2,sz,sz,sz,typeof tone==="function"?tone(i):tone));
  const line=pts=>({p:pts.map(([x,z])=>[x,0,z]),tone:"solid"});
  const posts=(x,top=200)=>[blk("pl",-x-10,-12,8,20,24,top),blk("pr",x-10,-12,8,20,24,top)];
  const U=20;
  // 3번: 점 추 줄
  const NX=[-100,-80,-40,0,40,80,100], HH=6;
  const loads=m=>[0,2,2,m,2,2,0], mom=m=>{ const w=loads(m), R=w.reduce((a,b)=>a+b)/2; return NX.map((x,i)=>R*(x+100)-w.slice(0,i).reduce((a,wj,j)=>a+wj*(x-NX[j]),0)); };
  // 6번: 아치 모양
  const SH=["반원","포물선","사슬 곡선","첨두 아치"], RR=5;
  const catH=h=>{ const a=solveS(2*RR,h); return x=>a*(cosh(RR/a)-cosh(x/a)); };
  const shapeF=[x=>Math.sqrt(Math.max(0,RR*RR-x*x)),x=>5*(1-(x/RR)**2),catH(5),x=>{ const c=5, r=10; return Math.sqrt(Math.max(0,r*r-(Math.abs(x)-c)**2*1)) ; }];
  // 첨두(정삼각): 왼쪽 반은 중심 (+5,0), 반지름 10
  shapeF[3]=x=>{ const c=5; return Math.sqrt(Math.max(0,100-(x<0?x-c:x+c)**2)); };
  const rise=[5,5,5,Math.sqrt(75)];
  const dev=memo(k=>{ const g=catH(rise[k]), f=shapeF[k]; let m=0; for(let i=0;i<=40;i++){ const x=-RR+i*RR/20; m=Math.max(m,Math.abs(f(x)-g(x))); } return m; });
  const MAT=[["돌",100,10,"아치"],["쇠사슬",0,100,"매단 줄"],["밧줄",0,60,"매단 줄"]];
  return {id:"catenary",title:"매단 줄로 모양 찾기",sub:"줄을 늘어뜨린 모양을 거꾸로 세우면 튼튼한 아치가 돼요.",legend:EX,key:"현수선 사슬 곡선 가우디 포물선 매단 줄 아치 모양 추",
    init:()=>({step:0,u:0,mw:6,fl:0,lr:110,sr:30,sh:2,th:6,mt:0}),
    goals:[["줄은 당기기만 해요",0],["뒤집으면 아치",1],["추로 모양 만들기",2],["줄 길이와 처짐",3],["포물선과 견주기",4],["좋은 아치 모양",5],["돌과 줄의 힘",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["줄이 받는 힘","당김만",1]];
      if(s===1) return [["모양",S.u<50?"매단 줄":S.u>50?"아치":"평평",1],["받는 힘",S.u<50?"당김":S.u>50?"누름":"0",0]];
      if(s===2){ const M=mom(S.mw), z=M[3]/HH/U; return [["가운데 추",S.mw+"kg",1],["가운데 처짐",num1(z)+"m",0]]; }
      if(s===3){ const L=10*S.lr/100, a=solveA(10,L); return [["처짐",num1(sagOf(a,10))+"m",1],["줄 끝 당김",num(10*(a+sagOf(a,10)))+"kg",0]]; }
      if(s===4){ const h=10*S.sr/100, a=solveS(10,h); return [["처짐",num1(h)+"m",0],["두 곡선 차이","최대 "+num1(Math.max(...seq(21,i=>{ const x=-5+i*.5; return Math.abs(depth(a,10,x)-h*(1-(x/5)**2)); }))*100)+"cm",1]]; }
      if(s===5){ const d=dev(S.sh); return [["줄 모양과 차이",num1(d*100)+"cm",0],["필요한 두께","약 "+num1(2*d*100)+"cm",1]]; }
      return [["강한 방향",S.mt?"당김":"누름",1]]; },
    steps:[
      {n:"늘어진 줄",k:"개념",h:"줄은 당기는 힘만 받아요",
       b:`<p>빨랫줄처럼 양 끝을 잡고 늘어뜨린 줄은 아래로 처지며 곡선을 그려요. 이 곡선이 <b>현수선</b>이에요. 줄은 당기는 힘만 받고 밀면 구부러져요.</p>`,
       r:`그래서 줄 모양은 ‘힘이 지나가는 길’ 그대로예요. 이 모양이 아치 설계의 열쇠가 돼요.`,
       scene:()=>{ const a=solveA(10,12), P=seq(13,i=>{ const x=-5+i*10/12; return [x*U,170-depth(a,10,x)*U]; }), sl=Math.sinh(5/a); return {B:[part("pad","gr",0,0,{w:290,d:100,h:8}),...posts(100,176),...beads("b",P,"acc")],W:[line(P),arr([-100,0,170],[-100-30,0,170+30*sl],"sun"),arr([100,0,170],[130,0,170+30*sl],"sun")],L:[lab("t0",-130,0,170+30*sl,"당겨요","sun"),lab("t1",0,0,P[6][1]-10,"줄 · 당기는 힘만","mute",34)],V:[[0,0,200]]}; }},
      {n:"뒤집기",k:"직접 해보기",h:"뒤집으면 줄이 아치가 돼요",
       b:`<p>줄 모양을 위아래로 뒤집어 볼게요. 당기던 힘이 <b>누르는 힘</b>으로 바뀌어요. 줄이 만든 모양은 돌이 눌려 서는 아치 모양이에요.</p>`,
       c:S=>ctl(range("뒤집기","u",S.u,0,100,10,S.u+"%","줄","아치"))+`<p>${S.u<50?"구슬이 줄을 당겨요. 당기는 힘만 흘러요.":S.u>50?"구슬이 서로 눌러요. 눌리는 힘만 흘러요. 서 있는 아치예요.":"가운데쯤에서 평평해져요. 곧 방향이 바뀌어요."}</p>`,
       r:`뒤집은 사슬 모양에는 휘는 힘이 거의 없어요. 돌 쌓기에 가장 알맞은 곡선이에요.`,
       scene:S=>{ const u=S.u/100, a=solveA(10,12), sag=sagOf(a,10), P=seq(13,i=>{ const x=-5+i*10/12; return [x*U,100+(1-2*u)*(sag/2-depth(a,10,x))*U+sag*U/2*0]; }); const tone=u<.5?"acc":u>.5?"sun":""; return {B:[part("pad","gr",0,0,{w:290,d:100,h:8}),...posts(100,170),...beads("b",P,tone)],W:[line(P)],L:[lab("t0",0,0,Math.max(...P.map(p=>p[1]))+14,u<.5?"당겨요":u>.5?"눌려요":"평평","sun")],V:[[0,0,200]]}; }},
      {n:"추 달기",k:"직접 해보기",h:"추를 달면 모양이 달라져요",legend:"추 무게는 예시이고, 줄 모양은 힘의 균형으로 계산했어요.",
       b:`<p>가우디는 줄에 작은 주머니를 달아 성당 모양을 연구했다고 알려져 있어요. 추가 몰린 곳이 뾰족하게 처져요.</p>`,
       c:S=>{ const M=mom(S.mw), z=M[3]/HH/U; return ctl(range("가운데 추","mw",S.mw,0,10,1,S.mw+"kg","가볍게","무겁게")+picks("보는 방향","fl",["매달아 보기","뒤집어 보기"],S.fl))+`<p>가운데 추 ${S.mw}kg이면 가운데가 <b>${num1(z)}m</b> 처져요. ${S.mw>=6?"뒤집으면 뾰족한 아치예요.":"둥근 곡선에 가까워요."}</p>`; },
       r:`컴퓨터가 없던 때의 계산기였어요.`,
       scene:S=>{ const M=mom(S.mw), w=loads(S.mw), up=S.fl, P=NX.map((x,i)=>[x,up?20+M[i]/HH:190-M[i]/HH]), pk=NX.map((x,i)=>i&&i<6?{...part("pack","pk"+i,x,0,{w:20,d:20,h:8+w[i]*4,m:i===3?"sun":"card"}),z:up?P[i][1]+6:P[i][1]-14-(8+w[i]*4)}:null).filter(Boolean); return {B:[part("pad","gr",0,0,{w:290,d:100,h:8}),...posts(100,up?30:200),...beads("b",P,up?"sun":"acc",8),...pk],W:[line(P)],L:[lab("w0",0,0,pk[2].z+pk[2].h+(up?4:0),`${S.mw}kg`,"sun",up?-26:-26)],V:[[0,0,210]]}; }},
      {n:"길이와 처짐",k:"직접 해보기",h:"팽팽할수록 끝이 세게 당겨요",legend:"폭 10m, 줄 1m당 10kg인 사슬로 계산했어요.",
       b:`<p>폭 10m에 줄을 걸어요. 줄이 길수록 많이 처지고, 팽팽할수록 끝을 잡는 힘이 커져요. 아치로 뒤집으면 발이 <b>옆으로 미는 힘</b>이 돼요.</p>`,
       c:S=>{ const L=10*S.lr/100, a=solveA(10,L), sg=sagOf(a,10), T=10*(a+sg), Hh=10*a; return ctl(range("줄 길이","lr",S.lr,102,150,2,num1(L)+"m","팽팽하게","느슨하게"))+`<p>처짐 <b>${num1(sg)}m</b>(폭의 ${pct(sg/10)}). 옆으로 당기는 힘은 ${num(Hh)}kg이고, 끝은 <b>${num(T)}kg</b>의 힘으로 당겨요.</p>`; },
       r:`줄이 폭의 2%만 길어도 처짐이 1m 가까이 나와요. 반대로 처짐을 줄이려면 아주 큰 힘이 필요해요.`,
       scene:S=>{ const L=10*S.lr/100, a=solveA(10,L), sg=sagOf(a,10), T=10*(a+sg), P=seq(13,i=>{ const x=-5+i*10/12; return [x*U,170-depth(a,10,x)*U]; }), sl=Math.sinh(5/a), k=Math.min(110,T*.5)/Math.hypot(1,sl); return {B:[part("pad","gr",0,0,{w:360,d:100,h:8}),...posts(100,176),...beads("b",P,"acc")],W:[line(P),arr([-100,0,170],[-100-k,0,170+k*sl],"sun"),arr([100,0,170],[100+k,0,170+k*sl],"sun")],L:[lab("t0",-100-k,0,170+k*sl,`${num(T)}kg`,"sun"),lab("t1",0,0,P[6][1]-10,`처짐 ${num1(sg)}m`,"mute",34)],V:[[0,0,230]]}; }},
      {n:"포물선과",k:"직접 해보기",h:"처진 줄과 포물선은 닮았어요",legend:"폭 10m에서 두 곡선을 직접 계산해 견줬어요.",
       b:`<p>던진 공이 그리는 <b>포물선</b>과 처진 줄은 닮았어요. 처짐이 작으면 거의 같고, 크게 처질수록 조금씩 달라져요.</p>`,
       c:S=>{ const h=10*S.sr/100, a=solveS(10,h), d=Math.max(...seq(21,i=>{ const x=-5+i*.5; return Math.abs(depth(a,10,x)-h*(1-(x/5)**2)); })); return ctl(range("처짐","sr",S.sr,5,60,5,num1(h)+"m","얕게","깊게"))+`<p>두 곡선의 차이는 최대 <b>${num1(d*100)}cm</b>(처짐의 ${pct(d/h)})예요. ${S.sr<=15?"눈으로는 거의 구별이 안 돼요.":"처짐이 깊어서 차이가 보이기 시작해요."}</p>`; },
       r:`현수교는 다리 바닥의 무게가 가로로 고르게 실려서 케이블이 포물선에 가까워요. 줄 자기 무게만 있으면 현수선이에요.`,
       scene:S=>{ const h=10*S.sr/100, a=solveS(10,h), xs=seq(11,i=>-5+i), C=xs.map(x=>[x*U,180-depth(a,10,x)*U]), Pp=xs.map(x=>[x*U,180-h*(1-(x/5)**2)*U]); return {B:[part("pad","gr",0,0,{w:290,d:100,h:8}),...posts(100,180),...beads("c",C,"acc",14),...beads("q",Pp,"sun",7).map(b=>({...b,y:-3.5}))],L:[lab("t0",-150,0,180,"사슬 곡선","acc"),lab("t1",150,0,180,"포물선","sun")],V:[[0,0,200]]}; }},
      {n:"아치 모양",k:"직접 해보기",h:"어떤 모양이 줄에 맞을까요?",legend:"폭 10m 아치로 계산했어요.",
       b:`<p><b>줄을 뒤집은 선</b>이 돌 안에 들어오면 돌이 눌리기만 해서 서요.</p>`,
       c:S=>{ const d=dev(S.sh), t=S.th/10, ok=d<=t/2+1e-9; return ctl(picks("아치 모양","sh",SH,S.sh)+range("돌 두께","th",S.th,2,14,1,num1(t)+"m","얇게","두껍게"))+`<p>줄과 아치선은 최대 ${num1(d*100)}cm 달라요. <b>${ok?"줄이 돌 안이라 서요.":"줄이 돌 밖이라 갈라져요."}</b></p>`; },
       r:`서는 방법 하나를 확인할 뿐이에요. 더 얇아도 서는 아치도 많아요.`,
       scene:S=>{ const k=S.sh, t=S.th/10, d=dev(k), ok=d<=t/2+1e-9, R=100, z0=40, th=t*U, ex=x=>shapeF[k](x/20)*20;
         let A; if(k===0) A=K.seg(R,R); else if(k===3) A=K.pointed(R,R*Math.sqrt(3)); else { A=seq(13,i=>{ const x=-R+i*R/6, e=.5, f=k===1?(x=>100*(1-(x/R)**2)):(x=>shapeF[2](x/20)*20), dz=(f(x+e)-f(x-e))/(2*e), L=Math.hypot(dz,1); return {x,z:f(x),nx:-dz/L,nz:1/L}; }); }
         const g=catH(rise[k]), line=seq(21,i=>{ const x=-RR+i*.5; return [x*20,0,z0+g(x)*20]; });
         return {B:[part("pad","gr",0,0,{w:290,d:130,h:8}),blk("pl",-R-30,-30,8,30,60,z0-8),blk("pr",R,-30,8,30,60,z0-8),...K.vous("a",A,[0,2,4,6,8,10,12],th,{z0,y:-30,t:60,tone:()=>ok?"":"bad"})],W:[{p:line,tone:"sun",over:1}],L:[lab("t0",0,0,z0+rise[k]*20+th+6,ok?"서 있어요":"갈라져요",ok?"ok":"bad"),lab("t1",-190,0,z0,"노란 선 = 줄 모양","sun",30)],V:[[0,0,z0+rise[k]*20+th+40]]}; }},
      {n:"돌과 줄",k:"직접 해보기",h:"돌은 누르고 줄은 당겨요",legend:"세기는 비교하기 쉽게 만든 예시 값이에요.",
       b:`<p>돌은 누르는 힘에 아주 강하고 당기는 힘에는 약해요. 줄과 사슬은 반대로, 당기는 힘만 견뎌요. 그래서 짝이 정해져요.</p>`,
       c:S=>{ const m=MAT[S.mt]; return ctl(picks("재료","mt",MAT.map(x=>x[0]),S.mt))+`<p>${m[0]}은 누르는 힘 <b>${m[1]||"못 견뎌요"}</b>, 당기는 힘 <b>${m[2]}</b>이에요. 그래서 <b>${m[3]}</b> 모양으로 써요.</p>`; },
       r:`돌 아치는 당기는 힘이 생기면 금이 가요. 그래서 줄 모양을 뒤집어 눌리기만 하게 만들어요. 쇠가 귀하던 때의 지혜예요.`,
       scene:S=>{ const m=MAT[S.mt], B=[part("bar","pr",-90,0,{w:60,d:60,h:Math.max(4,m[1]*1.6),m:"acc",grow:1}),part("bar","tn",90,0,{w:60,d:60,h:Math.max(4,m[2]*1.6),m:"sun",grow:1})]; return {B,L:[above(B[0],`누름 ${m[1]}`,{tone:m[1]?"":"mute"}),above(B[1],`당김 ${m[2]}`,{tone:""}),under(B[0],"누르는 힘"),under(B[1],"당기는 힘")],V:[[0,0,190]]}; }}
    ]};
})();

const STONEBRIDGE=(()=>{
  const K=GOTHIC.kit, {arr,blk,lab}=K, PI=Math.PI;
  // 돌 상판 한 장(폭 1m)이 자기 무게로 버티는 길이. 돌이 당김을 1㎠당 10kg까지 견딘다고 놓았어요(예시).
  const lmax=t=>Math.sqrt(51.3*t), need=L=>L*L/51.3;
  const water=(w=330,d=150)=>part("pad","wt",0,0,{w,d,h:6,m:"teal"});
  const ST=["징검다리","널다리","돌다리"];
  const SH=[["네모",1],["둥근",.6],["뾰족",.5],["양쪽 뾰족",.4]], shp=[[[-30,-15],[30,-15],[30,15],[-30,15]],seq(16,i=>[Math.cos(i/16*2*PI)*22,Math.sin(i/16*2*PI)*22]),[[-48,0],[-22,-16],[30,-16],[30,16],[-22,16]],[[-48,0],[-22,-16],[22,-16],[48,0],[22,16],[-22,16]]];
  const FW=v=>.5*1000*1.5*6*v*v/9806, RES=20;
  const BR=[["광통교","청계천의 큰 돌다리예요. 1410년에 돌로 다시 놓았고, 능의 돌 일부를 썼다고 전해져요."],["수표교","곁에 물 깊이를 재는 돌 눈금, 수표를 세웠다고 알려져요. 지금은 장충단공원에 있어요."]];
  const ROLE=[["석공","산에서 돌을 캐고 정으로 다듬어 크기와 면을 맞춰요."],["목수","돌을 올릴 임시 나무 틀과 도르래 틀을 짜요."],["일꾼","굴림대와 지렛대, 밧줄로 큰 돌을 옮겨요."],["책임자","돌 순서와 높이를 재고, 물이 불기 전에 일을 맞춰요."]];
  const slabRow=(n,x0,x1,z,t,tone="",id="s")=>seq(n+1,i=>{ const a=x0+(x1-x0)*i/(n+1), b=x0+(x1-x0)*(i+1)/(n+1); return blk(id+i,a,-20,z,b-a,40,t,tone); });
  const pierRow=(n,x0,x1,h,id="p")=>seq(n,i=>{ const x=x0+(x1-x0)*(i+1)/(n+1); return blk(id+i,x-8,-20,0,16,40,h,"acc"); });
  return {id:"stonebridge",title:"돌다리",sub:"돌 한 장으로 건널 수 있는 길이에는 한계가 있어요.",legend:EX,key:"돌다리 징검다리 교각 상판 광통교 수표교 홍수 물살 널다리",
    init:()=>({step:0,st:2,sd:40,np:3,ps:0,v:3,db:0,br:0,wd:1,nb:4,sp:1,ro:0}),
    goals:[["징검다리에서 돌다리까지",0],["상판 돌의 길이 한계",1],["교각 수와 물길",2],["물살과 교각 모양",3],["홍수에 쓸리는 힘",4],["광통교와 수표교",5],["다리 길이 계산",6],["다리 놓은 사람들",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["다리",ST[S.st],1]];
      if(s===1){ const L=lmax(S.sd/100); return [["상판 두께",S.sd+"cm",0],["한 장으로 건너는 길이",num1(L)+"m",1]]; }
      if(s===2){ const L=20/(S.np+1), t=need(L); return [["한 칸 길이",num1(L)+"m",0],["필요한 상판 두께",t>3?"3m 넘음":num1(t*100)+"cm",t>1?1:0],["물길이 막힘",pct(S.np*1.5/20),1]]; }
      if(s===3) return [["물이 미는 힘",SH[S.ps][1].toFixed(1)+"배",1]];
      if(s===4){ const F=FW(S.v)*(S.db?2:1); return [["물이 미는 힘",num1(F)+"톤",F>RES?1:0],["교각이 버티는 힘",RES+"톤",0]]; }
      if(s===5) return [["물 깊이",num1(S.wd)+"m",1],["상태",S.wd<1.5?"평소":S.wd<2.5?"조심":"위험",0]];
      if(s===6){ const sp=[2,3,4][S.sp], n=S.nb; return [["다리 길이",num1(n*sp+(n-1)*1.5)+"m",1],["걷는 시간",num(Math.round((n*sp+(n-1)*1.5)/1.2))+"초",0]]; }
      return [["맡은 일",ROLE[S.ro][0],1]]; },
    steps:[
      {n:"세 가지",k:"직접 해보기",h:"징검다리에서 돌다리까지",
       b:`<p>개울을 건너는 첫 방법은 돌을 띄엄띄엄 놓는 <b>징검다리</b>예요. 그다음은 나무를 걸친 <b>널다리</b>, 그리고 기둥(교각)과 돌 상판을 얹은 <b>돌다리</b>예요.</p>`,
       c:S=>ctl(picks("다리 종류","st",ST,S.st))+`<p>${["걸음마다 물에 젖을 수 있고, 물이 불면 잠겨서 못 건너요.","물 위로 건너지만 나무는 썩고 불에 타서 오래 못 가요.","돌은 오래가요. 홍수에 높이 솟은 길이 남아 있어요."][S.st]}</p>`,
       r:`돌다리는 만들기 어려운 대신, 수백 년 쓰는 것도 있어요.`,
       scene:S=>{ const k=S.st, B=[water(),blk("bl",-230,-70,0,80,140,30),blk("br",150,-70,0,80,140,30),{...part("person","me",-190,0,{m:"sun"}),z:30}];
         if(k===0) B.push(...seq(5,i=>blk("g"+i,-110+i*55,-16,0,30,32,22,"")));
         else if(k===1) B.push(blk("pl",-150,-20,30,300,40,8,"sun"));
         else B.push(...pierRow(3,-150,150,30),...slabRow(3,-150,150,30,10));
         return {B,L:[lab("t0",0,0,50,ST[k],"sun")],V:[[0,0,90]]}; }},
      {n:"돌 상판",k:"직접 해보기",h:"돌 한 장이 건너는 길이에는 한계가 있어요",legend:"돌이 당기는 힘을 1㎠당 10kg까지 견딘다고 놓고 계산했어요.",
       b:`<p>가로로 놓은 돌판은 자기 무게로 아래가 <b>당겨져</b> 갈라져요. 돌은 당기는 힘에 약하기 때문이에요. 두꺼울수록 더 먼 곳을 건너요.</p>`,
       c:S=>{ const L=lmax(S.sd/100), n=Math.ceil(6/L)-1; return ctl(range("상판 돌 두께","sd",S.sd,20,80,5,S.sd+"cm","얇게","두껍게"))+`<p>한 장으로 건너는 길이는 <b>${num1(L)}m</b>예요. 폭 6m 개울은 ${n<=0?"한 장으로 건너요.":`교각 ${n}개를 세워야 해요.`}</p>`; },
       r:`두께가 4배가 되어야 길이가 2배가 돼요. 큰 돌을 구하고 옮기기도 점점 어려워져서, 긴 다리는 교각을 세웠어요.`,
       scene:S=>{ const t=S.sd/100, L=lmax(t), n=Math.max(0,Math.ceil(6/L)-1), z=30, th=t*20, B=[water(),blk("bl",-190,-70,0,80,140,30),blk("br",110,-70,0,80,140,30)];
         if(n===0) B.push(blk("s0",-110,-20,z,220,40,th,"sun")); else B.push(...pierRow(n,-110,110,z),...slabRow(n,-110,110,z,th,"sun"));
         return {B,L:[lab("t0",0,0,z+th+4,`한 장 ${num1(L)}m`,"sun")],V:[[0,0,90]]}; }},
      {n:"교각 수",k:"직접 해보기",h:"교각이 많으면 돌은 얇아도 돼요",legend:"큰 개울 폭 20m, 교각 하나의 폭 1.5m로 계산했어요.",
       b:`<p>큰 개울 폭은 20m예요. 교각을 늘리면 칸이 짧아져서 상판을 얇게 쓸 수 있어요. 대신 교각이 <b>물길을 막아요</b>.</p>`,
       c:S=>{ const L=20/(S.np+1), t=need(L); return ctl(range("교각 수","np",S.np,0,6,1,S.np+"개","없음","6개"))+`<p>한 칸 ${num1(L)}m에는 상판이 ${t>3?"3m가 넘게 두꺼워야 해서 불가능해요.":`적어도 <b>${num(t*100)}cm</b> 두꺼워야 해요.`} 교각이 물길의 <b>${pct(S.np*1.5/20)}</b>를 막아요.</p>`; },
       r:`물길이 많이 막히면 홍수 때 물이 다리에 부딪혀 위험해져요. 그래서 알맞은 수를 찾는 것이 다리 설계예요.`,
       scene:S=>{ const L=20/(S.np+1), t=need(L), th=Math.min(40,t*10), n=S.np, B=[part("pad","wt",0,0,{w:290,d:120,h:6,m:"teal"}),blk("bl",-230,-60,0,80,120,30),blk("br",150,-60,0,80,120,30),...pierRow(n,-150,150,30).map(b=>({...b,w:15,d:50,y:-25})),...slabRow(n,-150,150,30,th,t>1?"bad":"sun").map(b=>({...b,y:-25,d:50}))]; return {B,L:[lab("t0",0,0,30+th+6,t>3?"너무 두꺼워요":`상판 ${num(t*100)}cm`,t>1?"bad":"sun")],V:[[0,0,100]]}; }},
      {n:"교각 모양",k:"직접 해보기",h:"물살을 가르는 모양이 있어요",legend:"힘의 비는 비교하려고 어림한 예시 값이에요.",
       b:`<p>교각 앞이 평평하면 물이 쾅 부딪혀요. 앞을 뾰족하게 가르거나 둥글게 하면 물이 옆으로 <b>미끄러져 흘러요</b>.</p>`,
       c:S=>ctl(picks("교각 모양(위에서 본 모습)","ps",SH.map(x=>x[0]),S.ps))+`<p>네모를 1로 보면 <b>${SH[S.ps][1].toFixed(1)}배</b>의 힘을 받아요. ${["물이 정면으로 부딪히고 뒤에 소용돌이가 생겨요.","둥글어서 물이 옆으로 흘러요.","앞이 뾰족해 물을 갈라요.","앞뒤가 뾰족해 소용돌이도 줄어요."][S.ps]}</p>`,
       r:`옛 돌다리 교각에는 배 앞처럼 뾰족한 ‘물 가르개’가 달린 것이 많아요.`,
       scene:S=>{ const f=SH[S.ps][1], bar=part("bar","fb",190,0,{w:46,d:46,h:Math.max(6,f*90),m:"acc",grow:1}); return {B:[part("pad","wt",-20,0,{w:300,d:150,h:6,m:"teal"}),prism("pi",shp[S.ps],{axis:"z",z:6,t:70,tone:"acc"}),bar],W:[-40,-20,0,20,40].map(y=>({p:[[-150,y*1.3,3],[-70,y*1.3,3]],tone:"road",arrow:1,flow:go2(1.4,"acc",2)})),L:[above(bar,`${f.toFixed(1)}배`,{tone:"sun"}),lab("t0",-110,0,10,"물 흐름","mute",30)],V:[[0,0,120]]}; }},
      {n:"홍수",k:"직접 해보기",h:"물이 두 배 빠르면 힘은 네 배예요",legend:"교각 폭 2m, 물 깊이 3m, 버티는 힘 20톤으로 계산했어요.",
       b:`<p>물이 교각을 미는 힘은 속도의 <b>제곱</b>에 비례해요. 속도가 두 배면 힘은 네 배예요. 나뭇가지와 쓰레기가 걸리면 미는 면이 넓어져요.</p>`,
       c:S=>{ const F=FW(S.v)*(S.db?2:1); return ctl(range("물 속도","v",S.v,1,8,.5,num1(S.v)+"m/초","느리게","빠르게")+picks("물에 떠내려온 것","db",["깨끗해요","나무가 걸렸어요"],S.db))+`<p>물이 미는 힘은 <b>${num1(F)}톤</b>이에요. ${F>RES?"교각이 버티는 20톤을 넘어서 교각이 밀려요.":"버티는 20톤 안이라 서 있어요."}</p>`; },
       r:`홍수철마다 다리 곁의 쓰레기를 치우는 일이 중요했던 까닭이에요.`,
       scene:S=>{ const F=FW(S.v)*(S.db?2:1), bad=F>RES, lv=14+S.v*7, B=[part("pad","wt",0,0,{w:300,d:140,h:lv,m:"teal"}),blk("pi",-20,-25,0,40,50,60,bad?"bad":"acc"),...(S.db?[part("pack","d0",-50,-10,{w:24,d:18,h:12,m:"card"}),part("pack","d1",-48,12,{w:20,d:20,h:10,m:"card"})]:[])]; return {B,W:[arr([-130,0,lv+14],[-130+Math.min(80,F*3.2),0,lv+14],bad?"bad":"sun")],L:[lab("t0",0,0,66,bad?"교각이 밀려요":"버텨요",bad?"bad":"ok"),lab("t1",-90,0,lv+14,`${num1(F)}톤`,"sun",-26)],V:[[0,0,100]]}; }},
      {n:"청계천",k:"직접 해보기",h:"광통교와 수표교 이야기",legend:"물 깊이 눈금은 이해를 돕는 예시예요.",
       b:`<p>다리를 고르고, 물이 불어나는 모습을 눈금으로 봐요.</p>`,
       c:S=>ctl(picks("다리","br",BR.map(x=>x[0]),S.br)+range("물 깊이","wd",S.wd,.5,3.5,.5,num1(S.wd)+"m","얕게","깊게"))+`<p>${BR[S.br][1]}</p><p>눈금이 <b>${S.wd<1.5?"평소":S.wd<2.5?"조심":"위험"}</b>이에요.</p>`,
       r:`수표는 물 높이를 재는 눈금이었어요.`,
       scene:S=>{ const lv=6+S.wd*14, B=[part("pad","wt",0,0,{w:300,d:150,h:lv,m:"teal"}),blk("bl",-230,-75,0,80,150,60),blk("br",150,-75,0,80,150,60),...pierRow(2,-150,150,60).map(b=>({...b,d:46,y:-23})),...slabRow(2,-150,150,60,12,S.br?"":"sun").map(b=>({...b,y:-23,d:46})),blk("sp",-26,-100,0,14,14,110,"sun"),...seq(4,i=>blk("tk"+i,-12,-100,14+i*28,6,14,6,i>=3?"bad":""))]; return {B,L:[lab("t0",-26,-100,118,"수표 눈금","sun"),lab("t1",100,0,lv+8,`${num1(S.wd)}m`,S.wd>=2.5?"bad":"mute")],V:[[0,0,130]]}; }},
      {n:"길이 계산",k:"직접 해보기",h:"몇 칸이면 몇 걸음일까요?",legend:"교각 폭 1.5m, 한 칸 3개 돌판, 걷는 속도 1.2m/초로 계산했어요.",
       b:`<p>다리 길이는 칸 수 × 한 칸 길이에, 교각 폭을 더해서 구해요. 칸이 길수록 상판 돌이 두꺼워서 무거워요.</p>`,
       c:S=>{ const sp=[2,3,4][S.sp], n=S.nb, Lt=n*sp+(n-1)*1.5, t=Math.max(.2,need(sp)), w=2.6*t*sp; return ctl(range("칸 수","nb",S.nb,2,8,1,S.nb+"칸","2칸","8칸")+picks("한 칸 길이","sp",["2m","3m","4m"],S.sp))+`<p>전체 <b>${num1(Lt)}m</b>, 걸어서 약 ${num(Lt/1.2)}초예요. 상판 돌은 ${3*n}장이고 한 장이 ${num1(w)}톤, 모두 약 <b>${num(w*3*n)}톤</b>이에요.</p>`; },
       r:`한 칸이 길어질수록 돌이 두꺼워져 한 장이 확 무거워져요. 4m 칸 돌판은 3m 칸의 두 배쯤이에요.`,
       scene:S=>{ const sp=[2,3,4][S.sp], n=S.nb, Lt=n*sp+(n-1)*1.5, k=6, x0=-Lt*k/2, x1=Lt*k/2, B=[part("pad","wt",0,0,{w:Math.max(220,Lt*k+60),d:100,h:6,m:"teal"}),...pierRow(n-1,x0,x1,30).map(b=>({...b,w:9,y:-20})),...slabRow(n-1,x0,x1,30,8,"").map(b=>({...b,y:-20,d:40}))]; return {B,L:[lab("t0",0,0,46,`${num1(Lt)}m`,"sun")],V:[[x0-20,0,60],[x1+20,0,60]]}; }},
      {n:"만든 사람들",k:"직접 해보기",h:"돌다리는 여럿이 함께 놓았어요",
       b:`<p>돌다리 하나에는 돌을 캐고 다듬고 옮기고 쌓는 사람이 모두 필요했어요. 큰 돌을 들어 올리는 거중기는 ancient 앱에서 배워요.</p>`,
       c:S=>ctl(picks("맡은 일","ro",ROLE.map(x=>x[0]),S.ro))+`<p><b>${ROLE[S.ro][0]}</b>: ${ROLE[S.ro][1]}</p>`,
       r:`다리를 놓는 일은 마을이나 나라가 맡는 큰 공사였어요. 물이 적은 겨울과 봄에 서둘렀다고 해요.`,
       scene:S=>{ const B=[part("pad","gr",0,0,{w:330,d:150,h:8}),blk("st",-20,-20,8,60,40,30,""),...ROLE.map((r,i)=>({...part("person","w"+i,-130+i*85,-60,{m:i===S.ro?"sun":"navy"}),z:8}))]; return {B,L:[lab("t0",-130+S.ro*85,-60,70,ROLE[S.ro][0],"sun")],V:[[0,0,100]]}; }}
    ]};
})();

const ARCHBRIDGE=(()=>{
  const K=GOTHIC.kit, {arr,blk,lab}=K, PI=Math.PI;
  const C9=[0,3,6,9,11,13,15,18,21,24], R=100, Z0=40, TH=14;
  const KS=["받침틀 세우기","양쪽 돌 쌓기","쐐기돌 넣기","받침틀 치우기","쐐기돌 없이 치우기"];
  const RM=["빼지 않음","쐐기돌","위쪽 곁돌","허리 돌","아래 돌"], RI=[-1,4,3,2,0];
  const WL=["물이 낮아요","아치 발 높이","물이 높아요"], WZ=[30,60,90];
  const MU=["모두 서 있어요","가운데 칸이 무너졌어요","끝 받침이 약해요"];
  // 둥근 아치 한 개를 돌로 쌓아요. keep(i)가 거짓이면 그 돌은 빼요.
  const ring=(id,S,o={})=>{ const {cx=0,z0=Z0,th=TH,y=-30,t=60,keep=()=>true,tone=()=>"",mv}=o; return K.vous(id,S,C9,th,{cx,z0,y,t,tone,mv}).filter((_,i)=>keep(i)); };
  const abut=(x,w=50,h=Z0,tone="",id="ab")=>blk(id+(x<0?"l":"r"),x<0?x-w:x,-30,0,w,60,h,tone);
  const seg=(r,h)=>K.seg(r,h,12);
  // 반원 아치에서 물이 흐르는 구멍의 넓이(㎡). 반지름 5m, 물 깊이 h m
  const wet=h=>{ const r=5; if(h<=0) return 0; if(h>=r) return PI*r*r/2; return r*r*Math.acos((r-h)/r)-(r-h)*Math.sqrt(2*r*h-h*h); };
  const HT=f=>50/f;
  // 조주교 모양: 폭 40m, 높이 8m. 5칸/m 비율로 그려요.
  const ZH=(()=>{ const f=8, Lw=40, S=K.seg(100,40,12), th=10, zc=(40*40-100*100)/(2*40), rr=40-zc, cols=seq(10,i=>{ const x0=-100+i*20, xm=x0+10, ze=zc+Math.sqrt(Math.max(0,rr*rr-xm*xm))+th, top=Z0+40+th+16; return {x0,ze:Z0+ze,top:Z0+40+th+16,area:(top-(Z0+ze))*20/25}; }); return {f,Lw,S,th,cols}; })();
  const HOLES=[[],[2,7],[1,2,7,8]];
  const wFill=k=>2*ZH.cols.filter((_,i)=>!HOLES[k].includes(i)).reduce((a,c)=>a+c.area,0)/ZH.Lw;
  const wTot=k=>2+wFill(k), thr=k=>wTot(k)*ZH.Lw*ZH.Lw/(8*ZH.f);
  return {id:"archbridge",title:"홍예교",sub:"가운데 돌 하나가 아치를 잠가서 돌다리를 서게 해요.",legend:EX,key:"홍예교 아치 다리 쐐기돌 승선교 조주교 받침틀 무지개다리",
    init:()=>({step:0,ks:3,rm:0,rs:3,wl:1,fl:3,mu:0,hl:0}),
    goals:[["아치가 힘을 건너요",0],["쐐기돌로 잠그기",1],["돌 하나를 빼면",2],["폭과 높이의 비",3],["승선교와 물그림자",4],["홍수와 아치 구멍",5],["여러 칸 홍예",6],["조주교와 작은 구멍",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["아치 속 힘","누름만",1]];
      if(s===1) return [["단계",KS[S.ks],1],["받침틀",S.ks===3||S.ks===4?"없음":"있음",0]];
      if(s===2) return [["뺀 돌",RM[S.rm],0],["아치",S.rm?"무너져요":"서 있어요",S.rm?1:0]];
      if(s===3){ const f=1+S.rs*.5; return [["아치 높이",num1(f)+"m",0],["옆으로 미는 힘",num1(HT(f))+"톤",1]]; }
      if(s===4) return [["수면",WL[S.wl],1]];
      if(s===5){ const h=S.fl*.5; return [["물 깊이",num1(h)+"m",0],["물이 지나는 넓이",num1(wet(h))+"㎡",1]]; }
      if(s===6) return [["가운데 기둥이 받는 옆힘",S.mu===1?"10톤":"0톤",S.mu===1?1:0]];
      return [["위 흙 무게(1m당)",num1(wTot(S.hl))+"톤",0],["옆으로 미는 힘",num(thr(S.hl))+"톤",1]]; },
    steps:[
      {n:"아치 다리",k:"개념",h:"아치는 짐을 옆으로 흘려 눌러요",
       b:`<p>아치로 건너는 다리를 <b>홍예교</b>라고 해요. 홍예는 무지개를 뜻해요. 위의 짐은 돌을 따라 호를 타고 내려가 양 끝으로 가요.</p><p>돌은 눌리기만 하니 아주 튼튼해요.</p>`,
       r:`평평한 돌판은 아래가 당겨져 갈라져요. 아치는 돌판보다 훨씬 긴 개울도 건널 수 있어요.`,
       scene:()=>{ const S=seg(R,R); return {B:[part("pad","wt",0,0,{w:360,d:120,h:6,m:"teal"}),abut(-R-0,60),abut(R,60),...ring("a",S)],W:[...[-60,0,60].map((x,i)=>arr([x,0,Z0+Math.sqrt(R*R-x*x)+TH+56],[x,0,Z0+Math.sqrt(R*R-x*x)+TH+8],"sun")),{p:seq(13,i=>{ const a=PI-i*PI/12; return [(R+TH/2)*Math.cos(a),0,Z0+(R+TH/2)*Math.sin(a)]; }),tone:"acc",arrow:1,over:1,flow:go2(2.2,"sun",3)}],L:[lab("t0",0,0,Z0+R+TH+60,"위의 짐","sun",-8),lab("t1",-R-30,0,Z0,"양 끝이 받아요","mute",30)],V:[[0,0,Z0+R+TH+60]]}; }},
      {n:"쐐기돌",k:"직접 해보기",h:"맨 위 돌이 아치를 잠가요",legend:"모양을 알아보기 쉽게 단순하게 그렸어요.",
       b:`<p>아치는 양쪽에서 쌓다가 맨 위 가운데에 <b>쐐기돌</b>을 박아요. 쐐기돌이 들어가면 돌들이 서로 눌러 아치가 서요. 그때까지는 나무 <b>받침틀</b>이 받쳐요.</p>`,
       c:S=>ctl(picks("공사 순서","ks",KS,S.ks))+`<p>${["먼저 아치 모양의 나무 받침틀을 세워 돌이 올라갈 틀을 만들어요.","양쪽에서 돌을 쌓아 올려요. 아직 서로 못 받쳐서 받침틀이 받치고 있어요.","맨 위에 쐐기돌을 박아요. 이제 돌들이 서로 눌러요.","받침틀을 치워도 서 있어요. <b>아치가 스스로 서요.</b>","쐐기돌 없이 받침틀을 치우면 양쪽 돌이 가운데로 무너져요."][S.ks]}</p>`,
       r:`받침틀을 치우는 날은 가장 조마조마했어요. 틀을 한 번에 빼지 않고 조금씩 내려 아치가 자리를 잡게 했어요.`,
       scene:S=>{ const k=S.ks, SS=seg(R,R), has=i=>k===0?false:(k===1||k===4)?i!==4:true, mv=k===4?(i=>[i<4?18:-18,-16-Math.abs(i-4)*3,0]):undefined, tone=i=>k===4?"bad":i===4?"sun":"";
         const B=[part("pad","wt",0,0,{w:360,d:120,h:6,m:"teal"}),abut(-R,60),abut(R,60),...ring("a",SS,{keep:has,tone,mv})];
         if(k<3) B.push(...K.vous("ct",SS,[0,12,24],-12,{z0:Z0,y:-20,t:40,tone:()=>"sun"}),blk("pp",-8,-20,6,16,40,Z0+R-12,"sun"));
         return {B,L:[lab("t0",0,0,Z0+R+TH+8,["받침틀","받침틀이 받쳐요","쐐기돌","스스로 서요","무너져요"][k],k===4?"bad":"sun")],V:[[0,0,Z0+R+TH+50]]}; }},
      {n:"돌 빼기",k:"직접 해보기",h:"돌 하나를 빼면 어떻게 될까요?",legend:"모양을 알아보기 쉽게 단순하게 그렸어요.",
       b:`<p>아치의 돌들은 서로 밀어서 서 있어요. 돌 하나가 빠지면 그 자리를 지나던 <b>힘의 길</b>이 끊겨요.</p>`,
       c:S=>ctl(picks("어느 돌을 뺄까요?","rm",RM,S.rm))+`<p>${["돌이 모두 있어서 힘이 끊김 없이 이어져요.","쐐기돌이 빠지면 양쪽 돌이 서로 받칠 곳이 없어 가운데로 무너져요.","위쪽 곁돌이 빠지면 윗돌이 틈으로 내려앉고 이웃도 따라와요.","허리 돌이 빠지면 위의 돌이 미끄러져 내려와요. 아치가 크게 틀어져요.","아래 돌이 빠지면 위 돌 전체가 흘러내려 한쪽이 무너져요."][S.rm]}</p>`,
       r:`그래서 옛 다리의 돌 하나가 도둑맞거나 깨지면 바로 고쳤어요. 틈이 작을 때가 가장 싸게 고쳐요.`,
       scene:S=>{ const r=RI[S.rm], SS=seg(R,R), mv=i=>r<0?[0,0,0]:Math.abs(i-r)===1?[(i<r?1:-1)*8,-22,(i<r?-1:1)*.12]:Math.abs(i-r)===2?[0,-8,0]:[0,0,0], tone=i=>r>=0&&Math.abs(i-r)<=1?"bad":i===4?"sun":""; return {B:[part("pad","wt",0,0,{w:360,d:120,h:6,m:"teal"}),abut(-R,60),abut(R,60),...ring("a",SS,{keep:i=>i!==r,tone,mv})],L:[lab("t0",0,0,Z0+R+TH+8,S.rm?"틈이 생겼어요":"모두 있어요",S.rm?"bad":"ok")],V:[[0,0,Z0+R+TH+50]]}; }},
      {n:"폭과 높이",k:"직접 해보기",h:"납작할수록 옆으로 더 밀어요",legend:"폭 10m, 위에서 누르는 무게 1m당 4톤으로 계산했어요.",
       b:`<p>다리 폭은 같은데 아치 높이를 바꿔 봐요. 아치가 납작할수록 양 끝의 받침이 <b>옆으로 받는 힘</b>이 커져요. 대신 길이 평평해서 걷기는 편해요.</p>`,
       c:S=>{ const f=1+S.rs*.5; return ctl(range("아치 높이","rs",S.rs,0,8,1,num1(f)+"m","납작하게","둥글게"))+`<p>옆으로 미는 힘은 <b>${num1(HT(f))}톤</b>이에요. 폭의 ${pct(f/10)} 높이예요. ${f<=2?"받침이 아주 튼튼해야 해요.":f>=5?"반원이라 옆힘이 가장 작아요.":"높이를 올릴수록 옆힘이 줄어요."}</p>`; },
       r:`옆힘은 (무게 × 폭²) ÷ (8 × 높이)로 구했어요. 높이가 반이 되면 옆힘은 두 배예요.`,
       scene:S=>{ const f=1+S.rs*.5, h=f*20, SS=seg(R,h), k=HT(f)*1.4; return {B:[part("pad","wt",0,0,{w:360+k*2,d:120,h:6,m:"teal"}),abut(-R,60),abut(R,60),...ring("a",SS)],W:[arr([-R-6,0,Z0+10],[-R-6-k,0,Z0+10]),arr([R+6,0,Z0+10],[R+6+k,0,Z0+10])],L:[lab("t0",-R-6-k,0,Z0+10,`옆으로 ${num1(HT(f))}톤`,"sun",34),lab("t1",0,0,Z0+h+TH+8,`높이 ${num1(f)}m`,"mute")],V:[[0,0,Z0+R+30]]}; }},
      {n:"승선교",k:"직접 해보기",h:"물에 비친 홍예는 동그란 달이에요",legend:"모양을 알아보기 쉽게 단순하게 그렸어요.",
       b:`<p>순천 선암사 계곡의 <b>승선교</b>는 숙종 때(1713년)에 놓았다고 알려진 보물이에요. 잔잔한 물 위에서는 홍예와 그림자가 이어져 원처럼 보여요.</p>`,
       c:S=>ctl(picks("수면 높이","wl",WL,S.wl))+`<p>${["물이 낮아서 그림자가 길쭉한 타원이에요. 홍예와 그림자 사이에 틈이 있어요.","수면이 아치 발에 닿아요. 홍예와 그림자가 이어져 <b>동그란 원</b>이 돼요.","물이 높아서 그림자가 짧아요. 반원이 위가 잘린 모양이에요."][S.wl]}</p>`,
       r:`홍예 틈으로 계곡 건너편 누각이 그림처럼 들어와 보이도록 놓았다고 해요.`,
       scene:S=>{ const zw=WZ[S.wl], SS=seg(R,R), M=SS.map(p=>({x:p.x,z:-p.z,nx:p.nx,nz:-p.nz})); return {B:[{...part("pad","wt",0,0,{w:360,d:120,h:2,m:"teal"}),z:zw-2},abut(-R,60,60),abut(R,60,60),...ring("a",SS,{z0:60}),...K.vous("m",M,C9,TH,{z0:2*zw-60,y:-30,t:60,tone:()=>"ghost"})],L:[lab("t0",0,0,60+R+TH+8,"승선교",""),lab("t1",-R-60,0,zw,"수면","sun",26)],V:[[0,0,60+R+TH+30],[0,0,20]]}; }},
      {n:"홍수",k:"직접 해보기",h:"물이 아치 안을 지나가요",legend:"반지름 5m인 반원 아치로, 물이 지나는 넓이를 계산했어요.",
       b:`<p>아치 다리는 물이 아치 아래로 지나가요. 물이 불면 지나는 길도 넓어져요. 하지만 물이 <b>아치 꼭대기를 넘으면</b> 다리 몸통을 직접 때려요.</p>`,
       c:S=>{ const h=S.fl*.5, a=wet(h); return ctl(range("물 깊이(아치 발 기준)","fl",S.fl,0,16,1,num1(h)+"m","낮게","높게"))+`<p>물이 지나는 넓이 <b>${num1(a)}㎡</b>(아치 전체의 ${pct(a/(PI*25/2))}). ${h<5?"아직 아치 아래로 흘러요.":h<6?"아치가 가득 찼어요. 더 오르면 물이 다리를 때려요.":"다리 위로 물이 넘쳐요. 짐이 위로 얹혀 더 위험해요."}</p>`; },
       r:`아치가 높을수록 물이 지나갈 길이 커서 홍수에 유리해요. 낮은 아치는 쉽게 막혀요.`,
       scene:S=>{ const h=S.fl*.5, zw=Z0+h*20, SS=seg(R,R); return {B:[{...part("pad","wt",0,0,{w:360,d:140,h:2,m:"teal"}),z:zw-2},abut(-R,60,Z0+R*.2),abut(R,60,Z0+R*.2),...ring("a",SS,{z0:Z0})],W:[-40,0,40].map(x=>({p:[[x,-120,Math.min(zw,Z0+R)-4],[x,-40,Math.min(zw,Z0+R)-4]],tone:"road",arrow:1,flow:go2(1.2,"acc",2)})),L:[lab("t0",0,0,zw+4,`물 ${num1(h)}m`,h>=5?"bad":"sun",-26)],V:[[0,0,Z0+R+60],[0,0,10]]}; }},
      {n:"여러 칸",k:"직접 해보기",h:"이웃 아치가 서로 받쳐 줘요",legend:"아치 하나가 미는 힘을 10톤으로 놓은 예시예요.",
       b:`<p>홍예가 여러 칸 이어진 다리에서 가운데 기둥은 양쪽 아치가 서로 반대로 밀어서 균형이 잡혀요. 한쪽이 사라지면 어떻게 될까요?</p>`,
       c:S=>ctl(picks("상황","mu",MU,S.mu))+`<p>${["기둥이 양쪽에서 10톤씩 반대로 받아 <b>0톤</b>이에요. 서로 균형이 잡혀요.","한쪽 아치가 사라져 기둥이 <b>10톤</b>을 한쪽으로만 받아요. 기둥이 기울고 이웃 아치도 틀어져요.","끝 받침이 밀려나면 맨 끝 아치가 벌어져요. 이웃 아치도 차례로 따라와요."][S.mu]}</p>`,
       r:`그래서 홍예교의 맨 끝 받침은 크고 무겁게 만들었어요. 한 칸이 무너지면 이웃도 위험해서 서둘러 보수했어요.`,
       scene:S=>{ const m=S.mu, SS=seg(50,50), B=[part("pad","wt",0,0,{w:420,d:120,h:6,m:"teal"})], W=[];
         const tone=i=>m?"bad":"";
         for(const [j,cx] of [[0,-100],[1,0],[2,100]]){ if(m===1&&j===1) continue; B.push(...K.vous("a"+j+"_",SS,C9,10,{cx,z0:Z0,y:-30,t:60,tone:()=>m&&j!==1?"bad":"",mv:m===2&&j===0?(()=>[-12,-4,0]):undefined})); }
         B.push(prism("pa",[[-60,0],[-40,0],[-40,Z0+8],[-60,Z0+8]],{axis:"y",y:-30,t:60,tone:m===1?"bad":"",rot:m===1?-.12:0}),prism("pb",[[40,0],[60,0],[60,Z0+8],[40,Z0+8]],{axis:"y",y:-30,t:60,tone:m===1?"bad":"",rot:m===1?.12:0}),prism("el",[[-180,0],[-140,0],[-140,Z0+8],[-180,Z0+8]],{axis:"y",y:-30,t:60,tone:m===2?"bad":"",rot:m===2?.14:0}),blk("er",140,-30,0,40,60,Z0+8,""));
         if(m===1) B.push(blk("r0",-14,-20,6,16,16,10,"bad"),blk("r1",8,6,6,14,14,8,"bad"),blk("r2",-6,-4,6,12,12,6,"bad"));
         const za=Z0+6, tn=m===1?"bad":"sun";
         W.push(arr([-92,0,za],[-62,0,za],tn),arr([92,0,za],[62,0,za],tn));
         if(m!==1) W.push(arr([-8,0,za],[-38,0,za],"sun"),arr([8,0,za],[38,0,za],"sun"));
         return {B,W,L:[lab("t0",0,0,Z0+60,MU[m],m?"bad":"ok")],V:[[0,0,Z0+60]]}; }},
      {n:"조주교",k:"직접 해보기",h:"몸통에 작은 구멍을 뚫었어요",legend:"폭 40m, 높이 8m인 납작한 아치로 계산한 예시예요.",
       b:`<p>중국의 <b>조주교</b>는 수나라 때(7세기 초) 놓았다고 알려진 오래된 돌다리예요. 폭 약 37m의 아주 납작한 아치예요. 양 끝 몸통에 작은 아치 구멍을 냈어요.</p>`,
       c:S=>ctl(picks("작은 구멍 수","hl",["없음","2개","4개"],S.hl))+`<p>위의 흙과 돌 무게는 1m당 <b>${num1(wTot(S.hl))}톤</b>이에요. 옆으로 미는 힘은 <b>${num(thr(S.hl))}톤</b>이에요. ${S.hl?`구멍이 없을 때(${num(thr(0))}톤)보다 ${pct(1-thr(S.hl)/thr(0))} 가벼워요. 홍수 때 물도 지나가요.`:"몸통이 꽉 차서 무거워요."}</p>`,
       r:`납작한 아치는 옆힘이 커서 받침이 중요해요. 구멍은 무게와 물 막힘을 함께 줄이는 꾀예요.`,
       scene:S=>{ const SS=ZH.S, B=[part("pad","wt",0,0,{w:340,d:120,h:6,m:"teal"}),abut(-100,70),abut(100,70),...K.vous("a",SS,C9,ZH.th,{z0:Z0,y:-30,t:60}).filter(_=>true)];
         ZH.cols.forEach((c,i)=>{ if(!HOLES[S.hl].includes(i)) B.push(blk("c"+i,c.x0,-30,c.ze,20,60,c.top-c.ze,"sun")); });
         B.push(blk("dk",-100,-30,Z0+40+ZH.th+16,200,60,8,""));
         return {B,L:[lab("t0",0,0,Z0+40+ZH.th+30,S.hl?`구멍 ${S.hl}개`:"구멍 없음","sun")],V:[[0,0,Z0+100]]}; }}
    ]};
})();

const ROPEBRIDGE=(()=>{
  const K=GOTHIC.kit, {arr,blk,lab}=K, Z0=100, WP=70;
  const RP=[["가는 줄",300],["보통 줄",600],["굵은 줄",1200]], SAFE=3;
  const FL=[["줄 하나",0],["발판 줄과 손줄",6],["나무 판자",25]];
  const need=(n,cap)=>{ const W=WP*n, Ta=cap/SAFE, x=W/(2*Ta); if(x>=1) return null; return 10*Math.tan(Math.asin(x)); };
  const Tc=(W,s)=>W*Math.sqrt(100+s*s)/(2*s);
  const CAP=1600, SG=2, TA=CAP/SAFE;
  const Tp=(W,s)=>{ const H=W*20/(8*s); return Math.hypot(H,W/2); };
  const F0=2, ZE=.05, amp=f=>{ const r=f/F0; return 1/Math.sqrt((1-r*r)**2+(2*ZE*r)**2); };
  const DF=[["닳은 줄","줄 하나가 닳으면 그 줄 쪽 힘이 이웃 줄로 옮겨요. 위험하지만 곧바로 무너지지는 않아요."],["느슨한 발판","발이 빠질 수 있어서 다치기 쉬워요. 판만 갈면 고쳐져요."],["흔들리는 말뚝","말뚝이 뽑히면 줄 전체가 풀려 다리가 한꺼번에 무너져요. 가장 먼저 봐야 해요."],["없는 손줄","손으로 잡을 곳이 없어서 중심을 잃기 쉬워요. 설치하면 바로 나아져요."]];
  const cliffs=()=>[part("pad","gr",0,0,{w:480,d:140,h:2,m:"teal"}),blk("cl",-230,-60,0,130,120,90),blk("cr",100,-60,0,130,120,90),blk("al",-120,-8,90,16,16,12,"acc"),blk("ar",104,-8,90,16,16,12,"acc")];
  const strand=pts=>({p:pts,tone:"solid"});
  const vee=s=>[[-100,0,Z0],[0,0,Z0-s*10],[100,0,Z0]];
  const para=(s,q=21)=>seq(q,i=>{ const x=-100+i*10; return [x,0,Z0-s*10*(1-(x/100)**2)]; });
  const man=(id,x,z,m="sun")=>({...part("person",id,x,0,{m}),z});
  return {id:"ropebridge",title:"줄다리와 출렁다리",sub:"줄은 처질수록 덜 당겨지고, 팽팽할수록 훨씬 더 당겨져요.",legend:EX,key:"줄다리 출렁다리 현수교 잉카 풀 다리 칡 덩굴 공진 처짐 장력",
    init:()=>({step:0,sg:2,rp:1,pn:2,fk:1,fw:0,sn:100,pp:4,sc:0,fs:1,df:2}),
    goals:[["협곡을 줄로 건너기",0],["처짐과 당기는 힘",1],["팽팽할수록 커지는 힘",2],["바닥 판의 무게",3],["풀과 덩굴로 만든 줄",4],["몇 사람이 건널까",5],["발을 맞추면 출렁여요",6],["먼저 고칠 곳",7]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["줄","하나",1]];
      if(s===1){ const g=S.sg/2; return [["처짐",num1(g)+"m",0],["줄이 당기는 힘",num(Tc(WP,g))+"kg",1]]; }
      if(s===2){ const m=need(S.pn,RP[S.rp][1]); return [["사람",S.pn+"명",0],["꼭 처져야 하는 깊이",m===null?"불가":num1(m)+"m",1]]; }
      if(s===3){ const q=4+FL[S.fk][1]*(S.fw?2:1), H=q*400/(8*2); return [["다리 무게",num1(q)+"kg/m",0],["줄이 당기는 힘",num(H)+"kg",1]]; }
      if(s===4){ const cap=S.sn*20*.7, W=2*(cap/SAFE)*Math.sin(Math.atan(.3)); return [["줄 하나가 견디는 힘",num(cap)+"kg",0],["건널 수 있는 사람","약 "+Math.max(0,Math.floor(W/WP))+"명",1]]; }
      if(s===5){ const W=WP*S.pp, T=S.sc?Tp(W,SG):Tc(W,SG); return [["줄이 받는 힘",num(T)+"kg",T>TA?1:0],["안전한 한계",num(TA)+"kg",0]]; }
      if(s===6){ const a=amp(S.fs/2*1); return [["흔들림",num1(a)+"배",a>4?1:0],["다리 고유 박자","초당 "+F0+"번",0]]; }
      return [["먼저 볼 곳",DF[S.df][0],1]]; },
    steps:[
      {n:"줄 하나로",k:"개념",h:"협곡을 줄로 건너요",
       b:`<p>깊은 골짜기에는 돌다리를 놓기 어려워요. 그래서 양쪽 절벽에 말뚝을 박고 <b>줄</b>을 걸쳐 건넜어요. 발 딛는 줄과 잡는 줄을 함께 거는 것이 보통이에요.</p>`,
       r:`줄은 돌이나 나무보다 가볍고 옮기기 쉬워요. 대신 처지고 흔들려서 조심해서 써야 해요.`,
       scene:()=>{ const P=para(2.4); return {B:[...cliffs(),man("me",0,Z0-24)],W:[strand(P),strand(P.map(([x,y,z])=>[x,0,z+34]))],L:[lab("t0",-100,0,102,"말뚝","mute",-6),lab("t1",0,0,Z0+10,"줄","sun",-8)],V:[[0,0,Z0+60]]}; }},
      {n:"처짐",k:"직접 해보기",h:"처질수록 줄이 덜 당겨져요",legend:"몸무게 70kg인 사람이 폭 20m 줄 한가운데 선 경우로 계산했어요.",
       b:`<p>줄 한가운데 사람이 서면 줄은 V자로 처져요. 많이 처질수록 줄이 위로 받치는 각도가 커져서 줄 속 힘이 <b>작아져요</b>.</p>`,
       c:S=>{ const g=S.sg/2, T=Tc(WP,g); return ctl(range("처짐","sg",S.sg,1,10,1,num1(g)+"m","팽팽하게","많이 처지게"))+`<p>줄이 양쪽으로 당기는 힘은 <b>${num(T)}kg</b>이에요. 사람 몸무게(70kg)의 ${num1(T/WP)}배예요. ${g<=1?"아주 팽팽해서 줄이 몸무게보다 훨씬 세게 당겨요.":g>=4?"힘은 작지만 발 아래가 꺼져서 건너기 힘들어요.":"적당히 처졌어요."}</p>`; },
       r:`수평에 가까운 줄은 아무리 당겨도 사람을 위로 들어 올리기 어려워요. 그래서 팽팽한 줄은 센 힘이 걸려요.`,
       scene:S=>{ const g=S.sg/2, T=Tc(WP,g), k=Math.min(110,T*.22), sl=g/10, L=Math.hypot(1,sl), P=vee(g); return {B:[...cliffs(),man("me",0,Z0-g*10)],W:[strand(P),arr([-100,0,Z0],[-100+k/L,0,Z0-k*sl/L],"sun"),arr([100,0,Z0],[100-k/L,0,Z0-k*sl/L],"sun")],L:[lab("t0",0,0,Z0-g*10+56,`${num(T)}kg`,"sun"),lab("t1",-150,0,Z0,"줄이 당겨요","mute",44)],V:[[0,0,Z0+40],[0,0,10]]}; }},
      {n:"팽팽함",k:"직접 해보기",h:"팽팽히 당길수록 끊기기 쉬워요",legend:"줄 끊어지는 힘의 3분의 1까지만 쓰기로 하고 계산했어요.",
       b:`<p>줄이 끊어지지 않으려면 <b>얼마나 처져야</b> 할까요? 줄 굵기와 사람 수를 정하면 처짐의 최소 깊이가 나와요. 팽팽히 걸수록 위험해요.</p>`,
       c:S=>{ const cap=RP[S.rp][1], m=need(S.pn,cap); return ctl(picks("줄 굵기(끊어지는 힘)","rp",RP.map(x=>x[0]+" "+x[1]+"kg"),S.rp)+range("한꺼번에 서는 사람","pn",S.pn,1,6,1,S.pn+"명","1명","6명"))+`<p>${m===null?`이 줄은 ${S.pn}명을 안전하게 못 받쳐요. 줄이 아무리 처져도 <b>안 돼요</b>.`:`처짐이 적어도 <b>${num1(m)}m</b>는 되어야 안전해요. 그보다 팽팽하면 줄이 위험해요.`}</p>`; },
       r:`끊어지는 힘의 3분의 1만 쓰는 건 줄이 낡고 흔들릴 때를 대비한 여유예요.`,
       scene:S=>{ const m=need(S.pn,RP[S.rp][1]), g=m===null?1:m, P=vee(g), n=S.pn, B=[...cliffs(),...seq(n,i=>man("m"+i,(i-(n-1)/2)*18,Z0-g*10,m===null?"bad":"sun"))]; return {B,W:[strand(P)],L:[lab("t0",0,0,Z0-g*10+58,m===null?"끊어져요":`처짐 ${num1(m)}m 이상`,m===null?"bad":"sun")],V:[[0,0,Z0+40],[0,0,10]]}; }},
      {n:"바닥 판",k:"직접 해보기",h:"바닥을 깔면 줄이 더 힘들어요",legend:"폭 20m, 처짐 2m, 줄 무게 1m당 4kg으로 계산했어요.",
       b:`<p>줄 하나를 타고 가기는 어려워서 발판과 판자를 깔아요. 그런데 바닥의 무게가 줄에 <b>계속 걸려요</b>. 폭이 넓을수록 더 무거워요.</p>`,
       c:S=>{ const q=4+FL[S.fk][1]*(S.fw?2:1), H=q*400/(8*2); return ctl(picks("바닥","fk",FL.map(x=>x[0]),S.fk)+picks("폭","fw",["한 사람 폭","두 사람 폭"],S.fw))+`<p>다리 자체 무게가 1m당 ${num1(q)}kg이에요. 줄은 사람이 없어도 <b>${num(H)}kg</b>의 힘으로 당겨져요.</p>`; },
       r:`나무판이 두꺼우면 안전하지만 줄이 더 굵어야 해요. 그래서 산골 다리는 가볍게 엮은 발판을 많이 썼어요.`,
       scene:S=>{ const P=para(2), w=(S.fw?12:6)*2, B=[...cliffs()]; if(S.fk) B.push(...seq(10,i=>{ const x=-90+i*20, z=Z0-20*(1-(x/100)**2); return blk("pl"+i,x-7,-w/2,z-(S.fk===2?5:2),14,w,S.fk===2?5:2,S.fk===2?"sun":"card"); })); return {B,W:[strand(P),...(S.fk?[strand(P.map(([x,y,z])=>[x,-w/2,z+26])),strand(P.map(([x,y,z])=>[x,w/2,z+26]))]:[])],L:[lab("t0",0,0,Z0+10,FL[S.fk][0],"sun",-8)],V:[[0,0,Z0+40]]}; }},
      {n:"풀 다리",k:"직접 해보기",h:"가는 풀줄을 꼬아 굵은 줄을 만들어요",legend:"가는 줄 한 가닥이 20kg을 견디고 꼬면 70%가 남는다고 놓은 예시예요.",
       b:`<p>페루 잉카의 <b>풀 다리</b>는 풀을 꼬아 줄을 만들어 해마다 새로 엮어 걸어요. 일본 산골에는 덩굴로 엮은 다리도 있어요. 가는 줄을 많이 꼬을수록 줄은 세져요.</p>`,
       c:S=>{ const cap=S.sn*20*.7, W=2*(cap/SAFE)*Math.sin(Math.atan(.3)); return ctl(range("한 줄에 꼬는 가는 줄","sn",S.sn,10,400,10,S.sn+"가닥","적게","많이"))+`<p>줄 하나가 약 <b>${num(cap)}kg</b>을 견뎌요. 처짐 3m일 때 사람이 약 ${Math.max(0,Math.floor(W/WP))}명 건널 수 있어요.</p>`; },
       r:`풀과 덩굴은 썩어서 해마다 다시 만들어야 해요. 마을 사람들이 함께 줄을 꼬고 걸었다고 전해져요.`,
       scene:S=>{ const n=Math.min(40,Math.ceil(S.sn/10)), B=seq(n,i=>blk("c"+i,-70+(i%10)*14,-30+Math.floor(i/10)*14,0,10,10,30+(i%3)*6,i%2?"sun":"card")), cap=S.sn*20*.7, br=part("bar","cp",110,0,{w:50,d:50,h:Math.max(6,cap*.04),m:"acc",grow:1}); return {B:[...B,br],L:[lab("t0",-10,0,50,`가는 줄 ${S.sn}가닥`,"mute"),above(br,`${num(cap)}kg`,{tone:"sun"})],V:[[0,0,120]]}; }},
      {n:"몇 사람",k:"직접 해보기",h:"몰려 서면 줄이 더 힘들어요",legend:"줄 끊어지는 힘 1,600kg, 처짐 2m, 몸무게 70kg으로 계산했어요.",
       b:`<p>같은 사람 수도 어떻게 서느냐에 따라 줄이 받는 힘이 달라요. 한가운데 몰려 서면 힘이 크고, 간격을 두고 줄지어 서면 힘이 나뉘어요.</p>`,
       c:S=>{ const W=WP*S.pp, T=S.sc?Tp(W,SG):Tc(W,SG), ok=T<=TA; return ctl(range("사람 수","pp",S.pp,1,12,1,S.pp+"명","1명","12명")+picks("서는 모습","sc",["한가운데 몰려서","고르게 줄지어"],S.sc))+`<p>줄이 받는 힘은 <b>${num(T)}kg</b>이에요. 안전한 한계는 ${num(TA)}kg이에요. ${ok?"건널 수 있어요.":"한계를 넘어요. 몇 명씩 나눠 건너야 해요."}</p>`; },
       r:`그래서 출렁다리에는 ‘동시에 몇 명까지’ 안내가 있어요. 여유를 둔 값이에요.`,
       scene:S=>{ const W=WP*S.pp, T=S.sc?Tp(W,SG):Tc(W,SG), bad=T>TA, n=S.pp, P=S.sc?para(SG+.5*Math.min(n,12)/6):vee(SG+.6*n/6), zt=x=>S.sc?Z0-(SG+.5*Math.min(n,12)/6)*10*(1-(x/100)**2):Z0-(SG+.6*n/6)*10*(1-Math.abs(x)/100);
         return {B:[...cliffs(),...seq(n,i=>{ const x=S.sc?-80+i*160/Math.max(1,n-1):(i-(n-1)/2)*12; return man("m"+i,n===1?0:x,zt(n===1?0:x),bad?"bad":"sun"); })],W:[strand(P)],L:[lab("t0",0,0,Z0+14,bad?"끊어질 수 있어요":"버텨요",bad?"bad":"ok")],V:[[0,0,Z0+40],[0,0,10]]}; }},
      {n:"출렁임",k:"직접 해보기",h:"발을 맞추면 다리가 크게 출렁여요",legend:"다리가 초당 2번 흔들리는 박자를 가졌다고 놓은 예시예요.",
       b:`<p>다리는 저마다 흔들리는 <b>박자</b>가 있어요. 걸음 박자가 그 박자와 맞으면 흔들림이 점점 커져요. 이것이 <b>공진</b>이에요.</p>`,
       c:S=>{ const f=S.fs/2, a=amp(f); return ctl(range("걸음 박자","fs",S.fs,1,7,1,num1(f)+"걸음/초","느리게","빠르게"))+`<p>${a>4?`다리의 박자와 거의 같아요. 흔들림이 가만히 서 있을 때의 <b>${num1(a)}배</b>예요.`:`박자가 달라서 흔들림은 <b>${num1(a)}배</b>예요. 크게 출렁이지 않아요.`}</p>`; },
       r:`1831년 영국 브로턴 다리는 군인들이 발을 맞춰 걸어서 크게 망가졌다고 알려져 있어요. 그래서 다리 위에서는 발을 맞추지 않아요.`,
       scene:S=>{ const f=S.fs/2, a=amp(f), d=Math.min(60,a*5), P=[-100,-50,0,50,100].map((x,i)=>[x,0,Z0-18*(1-(x/100)**2)]); return {B:[...cliffs(),man("me",0,Z0-18)],W:[strand(P.map(([x,y,z])=>[x,0,z-d*(1-(x/100)**2)])),{p:P.map(([x,y,z])=>[x,0,z+d*(1-(x/100)**2)]),tone:"mute"}],L:[lab("t0",0,0,Z0+22,a>4?"크게 출렁여요":"조용해요",a>4?"bad":"ok")],V:[[0,0,Z0+60],[0,0,10]]}; }},
      {n:"점검",k:"직접 해보기",h:"어디부터 고칠까요?",
       b:`<p>줄다리를 점검할 때 먼저 봐야 할 곳이 있어요. 하나를 골라 어떤 일이 생기는지 읽어 봐요.</p>`,
       c:S=>ctl(picks("살펴볼 곳","df",DF.map(x=>x[0]),S.df))+`<p>${DF[S.df][1]}</p>`,
       r:`오늘날 큰 다리는 civil 앱, 구조 계산의 원리는 build 앱에서 이어서 배워요. 줄이 힘을 나르는 이치는 그대로예요.`,
       scene:S=>{ const d=S.df, P=para(2), B=[...cliffs().map(b=>b.id==="al"&&d===2?{...b,tone:"bad"}:b),...(d===1?[blk("pl",-30,-8,Z0-22,20,16,3,"bad")]:[blk("pl",-30,-8,Z0-22,20,16,3,"card")]),man("me",30,Z0-14,"navy")]; return {B,W:[{...strand(P),tone:d===0?"bad":"solid"},...(d===3?[]:[strand(P.map(([x,y,z])=>[x,0,z+30]))])],L:[lab("t0",d===2?-100:0,0,Z0+(d===2?16:6),DF[d][0],"bad",-8)],V:[[0,0,Z0+60]]}; }}
    ]};
})();
