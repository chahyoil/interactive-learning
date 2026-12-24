"use strict";
/* ═════════ 1장 힘이 지나가는 길 ═════════ */

/* ───────── 새 부품 ───────── */
// 힘 화살표. up이 있으면 위로, 없으면 아래로 눌러요.
ART.structure1Arrow=(w,d,h,o)=>{ const m=MAT[o.m||"sun"], hh=Math.min(20,h*.55), x=w/2, y=d/2, up=o.up;
  const head=Y=>up?[[0,Y,h-hh],[w,Y,h-hh],[x,Y,h]]:[[0,Y,hh],[w,Y,hh],[x,Y,0]];
  return cube(x-4,y-4,up?0:hh,8,8,h-hh,m)+pg(head(y-3),m[2])+pg(head(y+4),m[1]); };
SIZE.structure1Arrow=[24,10,60];
// 받침: kind 0 롤러, 1 핀, 2 고정
ART.structure1Support=(w,d,h,o)=>{ const m=mat(o,"steel"), k=o.kind??1, x=w/2;
  if(k===2){ let s=cube(0,0,0,w,d,h,m); for(let i=0;i<4;i++) s+=line([[6+i*11,d,4],[14+i*11,d,h-4]],"var(--outline)",1.5); return s; }
  const z=k===0?14:7, tri=Y=>[[2,Y,z],[w-2,Y,z],[x,Y,h]];
  let s=cube(0,0,0,w,d,5,MAT.navy);
  if(k===0) for(const u of [w*.28,w*.72]) s+=disc(u,d*.5,9,7,"#dfe6ee")+disc(u,d*.82,9,7,"#35445f");
  else s+=cube(2,d*.15,5,w-4,d*.7,2,m);
  return s+pg(tri(d*.3),m[2])+pg([[x,d*.3,h],[w-2,d*.3,z],[w-2,d*.7,z],[x,d*.7,h]],m[2])+pg(tri(d*.7),m[1])+disc(x,d*.7,h-3,4,"#fff"); };
SIZE.structure1Support=[48,48,40];
// x-z 평면에 선, 면, 점을 그려요: items=[["l",점들,색,굵기],["g",점들,색],["c",점,반지름,색]]
ART.structure1Draw=(w,d,h,o)=>{ const y=d/2, q=a=>[a[0],y,a[1]];
  return o.items.map(it=>it[0]==="l"?line(it[1].map(q),it[2],it[3]):it[0]==="g"?pg(it[1].map(q),it[2],'class="n"'):disc(it[1][0],y,it[1][1],it[2],it[3],'style="stroke:var(--outline)"')).join(""); };
SIZE.structure1Draw=[100,4,100];

/* ───────── 1장이 함께 쓰는 도우미 ───────── */
ART.structure1Draw.kit=(()=>{
  const TEN="#2f9c95", CMP="var(--bad)", ZERO="#93a3b6", INK="var(--ink)";
  const D=(id,items,y=0)=>{ const all=items.flatMap(it=>it[0]==="c"?[it[1]]:it[1]), xs=all.map(a=>a[0]), zs=all.map(a=>a[1]), x0=Math.min(...xs), z0=Math.min(...zs), mv=a=>[Math.round((a[0]-x0)*10)/10,Math.round((a[1]-z0)*10)/10];
    return {id,art:"structure1Draw",tone:"art",x:x0,y:y-2,z:z0,w:Math.max(1,Math.max(...xs)-x0),d:4,h:Math.max(1,Math.max(...zs)-z0),items:items.map(it=>it[0]==="c"?["c",mv(it[1]),it[2],it[3]]:[it[0],it[1].map(mv),it[2],it[3]])}; };
  const T=(id,x,z,text,tone="",dy=0,y=0)=>({id,x,y,z,dy,text,tone});
  const arr=(id,x,len,o={})=>part("structure1Arrow",id,x,o.cy||0,{z:62,h:len,...o});
  const sup=(id,x,kind=1,o={})=>part("structure1Support",id,x,0,{kind,...o});
  const beam=(x0,x1,o={})=>({id:"beam",x:x0,y:-18,z:40,w:x1-x0,d:36,h:22,...o});
  // 막대 그림: 기준선에서 값만큼. f(t)는 0~L(m)에서의 값, k는 단위당 길이(음수면 아래로)
  const graph=(id,L,f,{z,k,color="var(--sun-l)",x0=-200,wid=400,upto=L,n=64})=>{ const X=t=>x0+t/L*wid, a=seq(n+1,i=>{ const t=Math.min(upto,i*L/n); return [X(t),z+f(t)*k]; });
    return D(id,[["g",[[x0,z],...a,[X(upto),z]],color],["l",[[x0,z],[x0+wid,z]],INK,2],["l",a,INK,2.5]]); };
  // 절점법을 한꺼번에 풀기. 당김이 +. 풀 수 없으면 null
  const solve=(N,M,loads,pin,roll)=>{ const n=Object.keys(N), col=M.length+3, A=n.flatMap(()=>[Array(col+1).fill(0),Array(col+1).fill(0)]);
    M.forEach(([a,b],j)=>{ const dx=N[b][0]-N[a][0], dy=N[b][1]-N[a][1], L=Math.hypot(dx,dy), i=n.indexOf(a)*2, k=n.indexOf(b)*2; A[i][j]+=dx/L; A[i+1][j]+=dy/L; A[k][j]-=dx/L; A[k+1][j]-=dy/L; });
    A[n.indexOf(pin)*2][M.length]=1; A[n.indexOf(pin)*2+1][M.length+1]=1; A[n.indexOf(roll)*2+1][M.length+2]=1;
    for(const [p,[fx,fy]] of Object.entries(loads)){ A[n.indexOf(p)*2][col]-=fx; A[n.indexOf(p)*2+1][col]-=fy; }
    for(let c=0;c<col;c++){ let r=c; for(let i=c+1;i<A.length;i++) if(Math.abs(A[i][c])>Math.abs(A[r][c])) r=i; if(Math.abs(A[r][c])<1e-9) return null; [A[c],A[r]]=[A[r],A[c]];
      for(let i=0;i<A.length;i++) if(i!==c){ const f=A[i][c]/A[c][c]; for(let k=c;k<=col;k++) A[i][k]-=f*A[c][k]; } }
    return A.slice(0,M.length).map((r,i)=>Math.round(r[col]/r[i]*100)/100); };
  const tone=f=>f===null||f===undefined?"var(--ink3)":Math.abs(f)<.01?ZERO:f>0?TEN:CMP;
  // 트러스 그림: at(점 이름) → [x,z]
  const truss=(id,N,M,at,color,width=()=>10)=>D(id,[...M.map((m,i)=>["l",[at(m[0]),at(m[1])],"var(--outline)",width(i)+3]),...M.map((m,i)=>["l",[at(m[0]),at(m[1])],color(i),width(i)]),...Object.keys(N).map(k=>["c",at(k),7,"#fff"])]);
  const kind=f=>Math.abs(f)<.01?"힘 없음":f>0?"당김":"압축";
  const kn=v=>num1(Math.abs(v))+"kN";
  return {D,T,arr,sup,beam,graph,solve,truss,tone,kind,kn,TEN,CMP,ZERO,INK};
})();

/* ═════════ 하중의 종류 ═════════ */
const LOADTYPES=(()=>{
  const {T,arr}=ART.structure1Draw.kit;
  const MATL=[["콘크리트",24,""],["강철",78,"dark"],["나무",6,"sun"]], ROOM=[["집 거실",2],["교실",3],["도서 창고",7]];
  const THING=[["기와 지붕",0],["교실의 학생",1],["쌓인 눈",2],["콘크리트 벽",0],["센 바람",2],["지진",2]], CAT=["건물 자기 무게","사람과 물건","날씨와 땅"];
  const WHY=["기와는 건물의 한 부분이라 늘 같은 자리에 있어요.","학생은 들어왔다 나갔다 해요.","눈은 <b>위에서</b> 눌러요. 계절과 지역에 따라 쌓이는 양이 달라요.","벽은 건물 자기 무게예요.","바람은 주로 <b>옆에서</b> 밀어요. 지붕을 들어 올리기도 해요.","지진은 <b>땅이 흔들려</b> 건물이 옆과 위아래로 힘을 받아요."];
  const PATH=[["바닥","짐이 먼저 바닥판에 올라타요."],["보","바닥이 무게를 양옆의 <b>보</b>에 넘겨요."],["기둥","보는 양 끝의 <b>기둥</b>에 넘겨요."],["기초","기둥은 아래의 넓은 <b>기초</b>에 넘겨요."],["땅","기초가 넓게 퍼뜨려 <b>땅</b>이 받아요."]];
  const box=(id,x,y,z,w,d,h,tone="",o={})=>({id,x,y,z,w,d,h,tone,...o});
  const frame=(hl=-1)=>{ const t=i=>hl===i?"sun":""; return [box("ground",-190,-130,-26,380,260,12,hl===4?"sun":"dark"),
    ...[-130,130].flatMap((x,i)=>[-70,70].flatMap((y,j)=>[box(`f${i}${j}`,x-28,y-28,-14,56,56,20,t(3)),box(`c${i}${j}`,x-11,y-11,6,22,22,104,t(2))])),
    box("b0",-145,-82,110,290,24,22,t(1)), box("b1",-145,58,110,290,24,22,t(1)), box("slab",-150,-90,132,300,180,12,t(0))]; };
  return {id:"load-types",title:"하중의 종류",sub:"건물이 받는 힘을 나눠 보고, 땅까지 가는 길을 따라가요.",legend:SIM,key:"고정 하중 활하중 점 하중 선 하중 면 하중 눈 바람 지진 기초 kN",
    init:()=>({step:0,len:4,mat:0,room:0,shape:0,q:3,s:2,it:0,ans:-1,at:0,fl:2}),
    enter:S=>{ S.at=0; S.ans=-1; }, changed:(S,k)=>{ if(k==="it") S.ans=-1; },
    acts:{down:S=>{ S.at=(S.at+1)%5; }},
    goals:[["자기 무게 계산하기",1],["방마다 다른 활하중",2],["점, 선, 면 하중",3],["면 하중을 선 하중으로",4],["하중 나누어 보기",5],["땅까지 가는 길",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["하중의 단위","kN",0]];
      if(s===1) return [["부피",num1(.25*S.len)+"m³",0],["자기 무게",num1(.25*S.len*MATL[S.mat][1])+"kN",1]];
      if(s===2) return [["바닥 넓이","20m²",0],["활하중 합",20*ROOM[S.room][1]+"kN",1]];
      if(s===3) return [["하중 모두 합치면","12kN",1]];
      if(s===4) return [["선 하중",S.q*S.s+"kN/m",1],["보 하나가 받는 합",S.q*S.s*4+"kN",0]];
      if(s===5) return [["고른 것",THING[S.it][0],0],["판정",S.ans<0?"?":S.ans===THING[S.it][1]?"맞아요":"다시",1]];
      if(s===6) return [["지금 받는 곳",PATH[S.at][0],1]];
      return [["1층 기둥 하나",20*S.fl+"kN",1],["필요한 기초 넓이",num1(.2*S.fl)+"m²",0]]; },
    steps:[
      {n:"하중",k:"개념",h:"건물을 누르는 힘이 하중이에요",
       b:`<p>책상에 책을 올리면 책상 다리가 그 무게를 바닥에 전해요. 건물이 받는 이런 힘이 <b>하중</b>이에요.</p><p>build 앱에서 본 기둥과 보를 이번에는 숫자로 따라가요.</p>`,
       r:`힘은 kN(킬로뉴턴)으로 재요. 1kN은 약 100kg인 물체의 무게예요.`,
       scene:()=>({B:[...frame(),arr("p",0,80,{z:144})],L:[T("l1",0,224,"하중","sun",-16),T("l2",150,144,"바닥","mute",-24,0),T("l3",130,50,"기둥","mute",0,160),T("l4",-130,-20,"기초","mute",26,120)]})},
      {n:"자기 무게",k:"직접 해보기",h:"건물 스스로도 무거워요",
       b:`<p>늘 그 자리에 있는 건물 무게가 <b>고정 하중</b>이에요. <b>부피 × 1m³의 무게</b>로 구해요. 단면은 0.5m × 0.5m예요.</p>`,
       c:S=>ctl(picks("재료","mat",MATL.map(m=>m[0]),S.mat)+range("길이","len",S.len,1,6,1,S.len+"m","1m","6m"))+`<p>${num1(.25*S.len)}m³ × ${MATL[S.mat][1]} = <b>${num1(.25*S.len*MATL[S.mat][1])}kN</b></p>`,
       legend:"1m³의 무게는 어림값이에요. 나무는 종류마다 달라요.",
       scene:S=>{ const w=S.len*80, v=.25*S.len*MATL[S.mat][1]; return {B:[box("piece",-w/2,-20,0,w,40,40,MATL[S.mat][2])],L:[T("l1",0,40,`${MATL[S.mat][0]} ${num1(v)}kN`,"sun",-30),T("l2",0,0,`길이 ${S.len}m`,"mute",44,20)],V:[[-240,0,0],[240,0,100]]}; }},
      {n:"활하중",k:"직접 해보기",h:"사람과 물건은 바뀌어요",
       b:`<p>옮겨 다니는 사람과 가구의 무게가 <b>활하중</b>이에요. 미리 셀 수 없어서 방 쓰임마다 1m²에 얼마로 정해요.</p>`,
       c:S=>ctl(picks("4m × 5m 방의 쓰임","room",ROOM.map(r=>r[0]),S.room))+`<p>${ROOM[S.room][1]}kN/m² × 20m² = <b>${20*ROOM[S.room][1]}kN</b></p>`,
       r:`값은 예시예요. 나라와 기준마다 달라요. 쓰임을 바꾸면 구조를 다시 확인해야 해요.`,
       scene:S=>{ const floor=box("floor",-170,-130,0,340,260,14), B=[floor]; seq([3,8,8][S.room],i=>{ const x=S.room===2?-110+(i%4)*75:-100+(i%(S.room?4:3))*(S.room?66:100), y=S.room===2?-55+Math.floor(i/4)*115:S.room?-45+Math.floor(i/4)*90:0; B.push(S.room===2?part("drawers","d"+i,x,y,{z:14,w:60,d:40,h:90}):part("person","p"+i,x,y,{z:14,m:["acc","sun","violet"][i%3]})); }); return {B,L:[T("l1",0,120,`${ROOM[S.room][0]} ${ROOM[S.room][1]}kN/m²`,"sun",-24)],V:[[0,0,140]]}; }},
      {n:"점·선·면",k:"직접 해보기",h:"같은 12kN도 퍼지는 모양이 달라요",
       b:`<p>한 곳을 누르면 <b>점 하중</b>(kN), 줄을 따라 누르면 <b>선 하중</b>(kN/m), 넓게 누르면 <b>면 하중</b>(kN/m²)이에요.</p>`,
       c:S=>ctl(picks("모양","shape",["점","선","면"],S.shape))+`<p>${["기둥 하나가 올라선 것처럼 <b>12kN</b>이 한 곳에 모여요.","벽처럼 4m에 걸쳐요. <b>3kN/m × 4m = 12kN</b>","4m × 3m 바닥에 고르게 퍼져요. <b>1kN/m² × 12m² = 12kN</b>"][S.shape]}</p>`,
       r:`합이 같아도 한 점에 모이면 그 근처가 더 크게 눌려요.`,
       scene:S=>{ const P=S.shape===0?[[0,0,90]]:S.shape===1?seq(5,i=>[-160+i*80,0,45]):seq(12,i=>[-150+(i%4)*100,-100+Math.floor(i/4)*100,28]); return {B:[box("floor",-200,-150,0,400,300,14),...P.map(([x,y,h],i)=>arr("a"+i,x,h,{z:14,cy:y}))],L:[T("l1",0,120,["12kN","3kN/m","1kN/m²"][S.shape],"sun",-30)],V:[[0,0,150]]}; }},
      {n:"면을 선으로",k:"직접 해보기",h:"보 하나는 가운데 띠를 맡아요",
       b:`<p>보는 양옆 보와의 <b>중간까지</b> 바닥을 맡아요. 그래서 <b>면 하중 × 보 간격 = 선 하중</b>이에요.</p>`,
       c:S=>ctl(range("면 하중","q",S.q,2,8,1,S.q+"kN/m²","가볍게","무겁게")+range("보 간격","s",S.s,1,3,1,S.s+"m","좁게","넓게"))+`<p>${S.q} × ${S.s} = <b>${S.q*S.s}kN/m</b>. 길이 4m면 모두 ${S.q*S.s*4}kN이에요.</p>`,
       scene:S=>{ const g=S.s*70; return {B:[...[-1,0,1].map(i=>box("g"+i,-200,i*g-10,0,400,20,30,i?"":"acc")),box("strip",-200,-g/2,32,400,g,6,"sun"),...seq(5,i=>arr("a"+i,-160+i*80,10+S.q*S.s*2.5,{z:40,m:"bad"}))],L:[T("l1",0,50+S.q*S.s*2.5,`${S.q*S.s}kN/m`,"sun",-30),T("l2",200,30,`띠 너비 ${S.s}m`,"mute",30,g/2)],V:[[0,-220,0],[0,220,0],[0,0,120]]}; }},
      {n:"나누기",k:"직접 해보기",h:"어느 무리의 하중일까요?",
       b:`<p>눈, 바람, 지진은 <b>날씨와 땅</b>에서 따로 와요. 하나를 고르고 무리를 맞혀 보세요.</p>`,
       c:S=>ctl(picks("무엇","it",THING.map(t=>t[0]),S.it)+picks("어느 무리?","ans",CAT,S.ans))+`<p>${S.ans<0?"무리를 눌러 보세요.":S.ans===THING[S.it][1]?"맞아요. "+WHY[S.it]:"다시 생각해 봐요. 건물의 일부인지, 들고 나는 것인지 따져 보세요."}</p>`,
       scene:S=>{ const k=S.it, B=[box("ground",-190,-110,-14,380,220,14,k===5?"sun":"dark"),part("tower","house",0,0,{h:110,m:"white"})], W=[]; if(k===2) B.push(box("snow",-52,-48,119,104,96,12,"ghost")); if(k<4) seq(3,i=>B.push(arr("a"+i,-36+i*36,44,{z:134,m:S.ans===THING[k][1]?"green":"sun"}))); else for(const [i,z] of (k===4?[40,80,120]:[-6]).entries()) W.push({p:[[-200,0,z],[-70,0,z]],tone:"bad thick",arrow:1}); if(k===5) W.push({p:[[200,0,-6],[90,0,-6]],tone:"bad thick",arrow:1}); return {B,W,L:[T("l1",0,180,THING[k][0],"sun",-20)],V:[[-200,0,0],[200,0,190]]}; }},
      {n:"가는 길",k:"직접 해보기",h:"바닥에서 땅까지 따라가요",
       b:`<p>하중은 중간에서 사라지지 않아요. 눌러서 한 칸씩 내려보내 보세요.</p>`,
       c:S=>ctl(act("down",S.at===4?"처음부터":"아래로 넘기기"))+`<p>${PATH[S.at][1]}</p>`,
       r:`이 길이 한 곳이라도 끊기면 위의 무게가 갈 곳을 잃어요. 기초까지 이어지는지 확인해요.`,
       scene:S=>({B:[...frame(S.at),arr("p",0,70,{z:144})],L:[T("l1",0,214,PATH[S.at][0]+" 차례","sun",-18)]})},
      {n:"쌓이면",k:"직접 해보기",h:"아래 기둥일수록 무거워요",
       b:`<p>한 층의 하중은 80kN이고 기둥 4개가 똑같이 나눠요. 1m²에 100kN을 견디는 땅이라고 해봐요.</p>`,
       c:S=>ctl(range("층수","fl",S.fl,1,5,1,S.fl+"층","1층","5층"))+`<p>80 ÷ 4 = 층마다 20kN. 1층 기둥은 <b>${20*S.fl}kN</b>이라 기초는 <b>${num1(.2*S.fl)}m²</b>가 필요해요.</p>`,
       r:`땅이 견디는 값은 예시예요. 실제로는 땅을 조사해서 정해요.`,
       scene:S=>{ const B=[], k=26+S.fl*12; for(const [i,x] of [-100,100].entries()) for(const [j,y] of [-60,60].entries()){ B.push(box(`f${i}${j}`,x-k/2,y-k/2,-16,k,k,16,"acc")); seq(S.fl,n=>B.push(box(`c${i}${j}_${n}`,x-9,y-9,n*62,18,18,50,n?"":"sun"))); } seq(S.fl,n=>B.push(box("s"+n,-120,-76,n*62+50,240,152,12))); return {B,L:[T("l1",100,20,`${20*S.fl}kN`,"sun",0,110),T("l2",-100,-16,`기초 ${num1(.2*S.fl)}m²`,"mute",34,110)],V:[[0,0,320],[0,0,-30]]}; }}
    ]};
})();

/* ═════════ 받침 반력 ═════════ */
const REACTIONS=(()=>{
  const {D,T,arr,sup,beam}=ART.structure1Draw.kit;
  const X=a=>-200+a*100, up=(id,x,R,m="green")=>arr(id,x,26+Math.abs(R)*6,{z:-(30+Math.abs(R)*6),up:R>=0,m:R<0?"bad":m});
  const KIND=[["롤러","위아래 힘 <b>하나</b>만 줘요. 옆으로는 굴러가요."],["핀","위아래와 옆, 힘 <b>둘</b>을 줘요. 돌아가는 건 막지 않아요."],["고정","위아래, 옆, 돌림까지 <b>셋</b>을 줘요. 꼼짝 못 해요."]];
  const TWO=[[8,1,4,3],[4,1,8,3],[8,2,4,2]];
  return {id:"reactions",title:"받침이 받쳐 주는 힘",sub:"보가 가만히 있으려면 받침이 얼마로 밀어야 할까요?",legend:SIM,key:"반력 롤러 핀 고정 모멘트 균형 지렛대 내민보",
    init:()=>({step:0,kind:0,R:6,d:2,a:1,two:0,o:2,tie:0}),
    goals:[["받침이 미는 힘",0],["받침 세 가지",1],["힘의 합이 0",2],["돌림의 합도 0",3],["반력 계산하기",4],["들리는 반력",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["하중","10kN",0],["반력","5kN + 5kN",1]];
      if(s===1) return [["받침",KIND[S.kind][0],0],["막는 움직임",S.kind+1+"가지",1]];
      if(s===2) return [["아래로","12kN",0],["위로",S.R+"kN",1]];
      if(s===3) return [["왼쪽 돌림","12kN·m",0],["오른쪽 돌림",12*S.d+"kN·m",1]];
      if(s===4) return [["A 반력",12-3*S.a+"kN",1],["B 반력",3*S.a+"kN",1]];
      if(s===5){ const [p,a,q,b]=TWO[S.two], B=(p*a+q*b)/4; return [["A 반력",p+q-B+"kN",1],["B 반력",B+"kN",1]]; }
      return [["A 반력",8-2*S.o+"kN",1],["B 반력",2*S.o+"kN",0]]; },
    steps:[
      {n:"반력",k:"개념",h:"받침은 되받아 밀어요",
       b:`<p>의자에 앉으면 의자가 나를 받쳐 올려요. 보를 받치는 곳이 되미는 힘을 <b>반력</b>이라고 해요.</p><p>가운데 10kN이면 양쪽이 5kN씩 밀어요.</p>`,
       r:`반력을 알아야 그 아래 기둥과 기초의 크기를 정할 수 있어요.`,
       scene:()=>({B:[beam(-200,200),sup("A",-200),sup("B",200,0),arr("P",0,80),up("RA",-200,5),up("RB",200,5)],L:[T("p",0,142,"10kN","sun",-20),T("a",-200,-60,"5kN","ok",26),T("b",200,-60,"5kN","ok",26)]})},
      {n:"받침 셋",k:"직접 해보기",h:"받침마다 막는 것이 달라요",
       b:`<p>바퀴 달린 <b>롤러</b>, 못 하나를 꽂은 <b>핀</b>, 벽에 박은 <b>고정</b> 받침이 있어요. 골라서 비교해 보세요.</p>`,
       c:S=>ctl(picks("받침","kind",KIND.map(k=>k[0]),S.kind))+`<p>${KIND[S.kind][1]}</p>`,
       r:`긴 다리에는 한쪽에 롤러처럼 움직이는 받침을 둬요. 더위에 늘어날 틈이 생겨요.`,
       scene:S=>{ const k=S.kind, fx=k===2, B=[sup("A",-100,k,fx?{h:100}:{}),beam(fx?-76:-120,140)], W=[{p:[[-100,40,fx?0:-70],[-100,40,fx?52:-8]],tone:"sun thick",arrow:1}]; if(k>0) W.push({p:[[-200,40,30],[-130,40,30]],tone:"acc thick",arrow:1}); if(k===2) W.push({p:seq(12,i=>{ const t=i/11*4.4-.6; return [-100+55*Math.cos(t),30,60+55*Math.sin(t)]; }),tone:"bad thick",arrow:1}); return {B,W,L:[T("a",-100,-70,"위아래","sun",18,40),...(k>0?[T("b",-200,30,"옆","",-22,40)]:[]),...(k>1?[T("c",-100,120,"돌림","bad",-18,30)]:[])],V:[[-220,40,-90],[150,0,150]]}; }},
      {n:"위아래",k:"직접 해보기",h:"위로 미는 합 = 아래로 누르는 합",
       b:`<p>보가 가만히 있으려면 <b>힘의 합이 0</b>이어야 해요. 두 받침이 함께 미는 힘을 맞춰 보세요.</p>`,
       c:S=>ctl(range("두 받침이 미는 힘","R",S.R,0,20,2,S.R+"kN","0","20kN"))+`<p>${S.R<12?`${12-S.R}kN이 모자라 보가 <b>내려가요</b>.`:S.R>12?`${S.R-12}kN이 남아 보가 <b>떠올라요</b>.`:"위 12kN, 아래 12kN. <b>가만히 있어요.</b>"} 그림은 방향만 보여 줘요.</p>`,
       r:`실제 받침은 누르는 만큼만 되밀어서 저절로 균형이 맞아요.`,
       scene:S=>{ const dz=(S.R-12)*5; return {B:[beam(-200,200,{z:40+dz,tone:S.R===12?"acc":"bad"}),arr("P",0,80,{z:62+dz}),arr("RA",-200,20+S.R*3,{z:dz+20-S.R*3,up:1,m:"green"}),arr("RB",200,20+S.R*3,{z:dz+20-S.R*3,up:1,m:"green"})],L:[T("p",0,142+dz,"12kN","sun",-20),T("a",-200,dz-40,`${S.R/2}kN`,"ok",30),T("b",200,dz-40,`${S.R/2}kN`,"ok",30)],V:[[-200,0,-80],[200,0,190]]}; }},
      {n:"돌림",k:"직접 해보기",h:"돌리는 힘도 맞아야 해요",
       b:`<p>시소처럼 <b>힘 × 거리</b>가 돌리는 힘, <b>모멘트</b>예요. 왼쪽은 6kN × 2m예요. 12kN을 놓을 곳을 찾아보세요.</p>`,
       c:S=>ctl(range("12kN의 거리","d",S.d,.5,2,.5,S.d+"m","가까이","멀리"))+`<p>왼쪽 12, 오른쪽 ${12*S.d}. ${S.d<1?"왼쪽이 커서 왼쪽이 내려가요.":S.d>1?"오른쪽이 커서 오른쪽이 내려가요.":"똑같아서 <b>수평</b>이에요."}</p>`,
       r:`단위는 kN·m예요. 두 배 무거워도 거리가 절반이면 돌림이 같아요.`,
       scene:S=>{ const s=Math.sign(S.d-1)*.14, at=(x,up=0)=>[x*Math.cos(s),60-x*Math.sin(s)+up], l=at(-200,26), r=at(S.d*100,32); return {B:[sup("A",0,1,{w:60,h:52}),D("see",[["l",[at(-220),at(220)],"var(--outline)",18],["l",[at(-220),at(220)],"var(--acc)",13]]),D("w1",[["c",l,20,"var(--sun)"]]),D("w2",[["c",r,28,"var(--sun)"]])],L:[T("a",l[0],l[1],"6kN","sun",-36),T("b",r[0],r[1],"12kN","sun",-44),T("c",-100,0,"2m","mute",10),T("d",S.d*50,0,S.d+"m","mute",40)],V:[[-240,0,-20],[240,0,160]]}; }},
      {n:"반력 계산",k:"직접 해보기",h:"A를 중심으로 돌려 봐요",
       b:`<p>A에서의 돌림을 맞추면 <b>B × 4m = 12kN × 거리</b>예요. A는 12kN에서 B를 뺀 값이에요. 하중을 옮겨 보세요.</p>`,
       c:S=>ctl(range("A에서 하중까지","a",S.a,0,4,1,S.a+"m","A 위","B 위"))+`<p>B = 12 × ${S.a} ÷ 4 = <b>${3*S.a}kN</b><br>A = 12 − ${3*S.a} = <b>${12-3*S.a}kN</b></p>`,
       r:`돌림의 중심을 받침에 두면 그 받침의 반력이 식에서 빠져서 풀기 쉬워요.`,
       scene:S=>({B:[beam(-200,200),sup("A",-200),sup("B",200,0),arr("P",X(S.a),84),up("RA",-200,12-3*S.a),up("RB",200,3*S.a)],L:[T("p",X(S.a),146,"12kN","sun",-20),T("a",-200,-104,`A ${12-3*S.a}kN`,"ok",22),T("b",200,-104,`B ${3*S.a}kN`,"ok",22)],V:[[-200,0,-130],[200,0,180]]})},
      {n:"가까운 쪽",k:"직접 해보기",h:"무거운 쪽 받침이 더 받아요",
       b:`<p>짐이 둘이면 <b>하나씩 계산해 더해요</b>. 8kN과 4kN의 자리를 바꿔 비교해 보세요.</p>`,
       c:S=>{ const [p,a,q,b]=TWO[S.two], B=(p*a+q*b)/4; return ctl(picks("놓는 법","two",["8kN이 왼쪽","8kN이 오른쪽","둘 다 가운데"],S.two))+`<p>B = (${p}×${a} + ${q}×${b}) ÷ 4 = <b>${B}kN</b>, A = 12 − ${B} = <b>${12-B}kN</b></p>`; },
       r:`창고에서 무거운 짐을 기둥 가까이에 두면 보 가운데가 덜 휘어요.`,
       scene:S=>{ const [p,a,q,b]=TWO[S.two], B=(p*a+q*b)/4, same=a===b; return {B:[beam(-200,200),sup("A",-200),sup("B",200,0),arr("P",same?-14:X(a),30+p*7,{m:p>q?"bad":"sun"}),arr("Q",same?14:X(b),30+q*7,{m:q>p?"bad":"sun"}),up("RA",-200,12-B),up("RB",200,B)],L:[T("p",same?-60:X(a),92+p*7,p+"kN","sun",-22),T("q",same?60:X(b),92+q*7,q+"kN","sun",-22),T("a",-200,-72,`A ${12-B}kN`,"ok",28),T("b",200,-72,`B ${B}kN`,"ok",28)],V:[[-200,0,-110],[200,0,190]]}; }},
      {n:"들림",k:"직접 해보기",h:"반력이 음수면 들려요",
       b:`<p>받침 밖으로 2m 내민 보예요. 8kN을 끝으로 보내고 A 반력의 부호를 보세요.</p>`,
       c:S=>ctl(range("A에서 하중까지","o",S.o,0,6,1,S.o+"m","A","내민 끝")+picks("A 받침","tie",["얹기만 함","묶어 둠"],S.tie))+`<p>A = 8 − 2×${S.o} = <b>${8-2*S.o}kN</b>. ${S.o<4?"위로 받치면 돼요.":S.o===4?"0이라 A는 쉬고 있어요.":S.tie?"A가 <b>아래로 붙잡아</b> 버텨요.":"<b>A가 들려서 넘어가요.</b>"}</p>`,
       scene:S=>{ const R=8-2*S.o, fly=R<0&&!S.tie, x=o=>-200+o*80, zb=t=>fly?51+(x(4)-t)*.2:51, P=x(S.o); return {B:[sup("A",x(0),1,{m:S.tie?"acc":"steel"}),sup("B",x(4),0),D("bm",[["l",[[x(0),zb(x(0))],[x(6),zb(x(6))]],"var(--outline)",22],["l",[[x(0),zb(x(0))],[x(6),zb(x(6))]],fly?"var(--bad)":"var(--acc-l)",17]]),arr("P",P,70,{z:zb(P)+12}),...(fly?[]:[up("RA",x(0),R)]),up("RB",x(4),2*S.o)],L:[T("p",P,zb(P)+82,"8kN","sun",-20),T("a",x(0),-100,fly?"A 들림":`A ${R}kN`,R<0?"bad":"ok",18),T("b",x(4),-100,`B ${2*S.o}kN`,"ok",18)],V:[[-200,0,-140],[280,0,200]]}; }}
    ]};
})();

/* ═════════ 전단력과 휨모멘트 ═════════ */
const SHEARMOM=(()=>{
  const {D,T,arr,sup,beam,graph}=ART.structure1Draw.kit;
  const X=a=>-200+a*100, V=x=>x<1?9:-3, M=x=>x<=1?9*x:12-3*x;
  const base=(P=[[1,12]],o={})=>[beam(-200,200,o),sup("A",-200),sup("B",200,0),...P.map(([a,p],i)=>arr("P"+i,X(a),26+p*4))];
  const tags=(P=[[1,12]])=>P.map(([a,p],i)=>T("p"+i,X(a),88+p*4,p+"kN","sun",-20));
  const cut=(x,gap=26)=>[{...beam(-200,X(x)-gap/2),id:"beam"},{...beam(X(x)+gap/2,200),id:"beam2"}];
  const CASE=[{P:[[1,12],[3,4]],M:x=>10*x-(x>1?12*(x-1):0)-(x>3?4*(x-3):0),V:x=>x<1?10:x<3?-2:-6,best:1},{P:[[1,4],[3,12]],M:x=>6*x-(x>1?4*(x-1):0)-(x>3?12*(x-3):0),V:x=>x<1?6:x<3?2:-10,best:3},{P:[],M:x=>8*x-2*x*x,V:x=>8-4*x,best:2}];
  return {id:"shear-moment",title:"보 안쪽의 힘 그림",sub:"보를 잘라 보면 보이지 않던 힘이 나타나요.",legend:SIM,key:"전단력 휨모멘트 SFD BMD 단면 PL/4 wL2/8 등분포",
    init:()=>({step:0,x:2,v:.5,m:1,g:0,pp:8,L:4,w:4,wl:4,cs:0,f:2}),
    enter:S=>{ S.g=0; }, acts:{draw1:S=>{ S.g=S.g===4?0:S.g+1; }},
    goals:[["잘라서 안쪽 보기",0],["전단력 계산",1],["휨모멘트 계산",2],["두 그림 이어 그리기",3],["PL÷4와 wL²÷8",5],["가장 큰 자리 찾기",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["자른 자리",S.x+"m",1]];
      if(s===1) return [["A 반력","9kN",0],["전단력",V(S.v)+"kN",1]];
      if(s===2) return [["자른 자리",S.m+"m",0],["휨모멘트",M(S.m)+"kN·m",1]];
      if(s===3) return [["그린 곳",`0~${S.g}m`,0],["그 자리 모멘트",M(S.g)+"kN·m",1]];
      if(s===4) return [["가장 큰 모멘트",S.pp*S.L/4+"kN·m",1]];
      if(s===5) return [["전체 하중",S.w*S.wl+"kN",0],["가장 큰 모멘트",S.w*S.wl*S.wl/8+"kN·m",1]];
      const c=CASE[S.cs]; return [["여기 모멘트",num1(c.M(S.f))+"kN·m",1],["가장 큰 자리",S.f===c.best?"찾았어요!":"?",1]]; },
    steps:[
      {n:"자르기",k:"직접 해보기",h:"자른 면에도 힘이 있어요",
       b:`<p>떡을 자르면 속이 보이듯, 보를 머릿속에서 잘라요. 자른 면을 <b>단면</b>이라고 해요.</p>`,
       c:S=>ctl(range("자를 자리","x",S.x,.5,3.5,.5,S.x+"m","왼쪽","오른쪽"))+`<p>왼쪽 토막이 가만히 있으려면, 자른 면에서 오른쪽 토막이 <b>힘</b>과 <b>돌림</b>을 줘야 해요.</p>`,
       r:`잘라낸 어느 쪽 토막을 봐도 균형이 맞아요. 계산이 쉬운 쪽을 골라요.`,
       scene:S=>({B:[...cut(S.x,44),sup("A",-200),sup("B",200,0),arr("P",0,60,{z:S.x===2?100:62})],W:[{p:[[X(S.x)-14,20,18],[X(S.x)-14,20,88]],tone:"acc thick",arrow:1},{p:[[X(S.x)+14,20,88],[X(S.x)+14,20,18]],tone:"acc thick",arrow:1}],L:[T("c",X(S.x),10,"단면","",36,20),T("p",0,S.x===2?160:122,"8kN","sun",-20)],V:[[-220,0,0],[220,0,180]]})},
      {n:"전단력",k:"직접 해보기",h:"위아래로 어긋나게 하는 힘",
       b:`<p>가위처럼 자르려는 힘이 <b>전단력</b>이에요. 왼쪽 토막의 <b>위로 힘 − 아래로 힘</b>으로 구해요.</p>`,
       c:S=>ctl(range("자른 자리","v",S.v,.5,3.5,1,S.v+"m","A쪽","B쪽"))+`<p>${S.v<1?"왼쪽에는 반력 9kN뿐이라 <b>9kN</b>이에요.":"9 − 12 = <b>−3kN</b>. 부호는 어긋나는 방향이 바뀌었다는 뜻이에요."}</p>`,
       r:`점 하중이 없는 구간에서는 전단력이 일정해요. 하중을 지날 때 그만큼 뚝 떨어져요.`,
       scene:S=>{ const x=X(S.v), v=V(S.v); return {B:[...cut(S.v,30),sup("A",-200),sup("B",200,0),arr("P",-100,74),arr("RA",-200,80,{z:-80,up:1,m:"green"}),arr("V",x-4,26+Math.abs(v)*7,{z:v>0?66:-30-Math.abs(v)*3,up:v<0?1:0,m:"acc",cy:40})],L:[T("p",-100,136,"12kN","sun",-20),T("a",-200,-80,"9kN","ok",26),T("v",x,v>0?92+v*7:-30-v*7,Math.abs(v)+"kN","",v>0?-20:20,40)],V:[[-220,0,-90],[220,40,190]]}; }},
      {n:"휨모멘트",k:"직접 해보기",h:"휘게 하는 돌림이에요",
       b:`<p>자른 면에서 보를 휘게 하는 돌림이 <b>휨모멘트</b>예요. 왼쪽 토막의 <b>힘 × 거리</b>를 더하고 빼요.</p>`,
       c:S=>ctl(range("자른 자리","m",S.m,0,4,1,S.m+"m","A","B"))+`<p>${S.m<=1?`9 × ${S.m} = <b>${M(S.m)}kN·m</b>`:`9 × ${S.m} − 12 × ${S.m-1} = <b>${M(S.m)}kN·m</b>`}. 막대 길이가 그 크기예요.</p>`,
       r:`아래로 처지게 휘면 아래쪽은 당겨지고 위쪽은 눌려요.`,
       scene:S=>({B:[...base(),graph("bmd",4,M,{z:-40,k:-9}),D("mk",[["l",[[X(S.m),62],[X(S.m),-40-M(S.m)*9]],"var(--sun-d)",5]],30)],L:[...tags(),T("m",X(S.m),-40-M(S.m)*9,`${M(S.m)}kN·m`,"sun",26,30)],V:[[-220,0,-150],[220,0,180]]})},
      {n:"이어 그리기",k:"직접 해보기",h:"두 그림은 짝이에요",
       b:`<p>위는 전단력, 아래는 모멘트 그림이에요. <b>전단력 그림의 넓이만큼</b> 모멘트가 변해요. 1m씩 그려 보세요.</p>`,
       c:S=>ctl(act("draw1",S.g===4?"다시 그리기":"1m 더 그리기"))+`<p>${["A에서 모멘트는 0이에요.","넓이 9 × 1 = +9. 모멘트가 <b>9</b>까지 커져요.","넓이 −3 × 1. 9에서 <b>6</b>으로 줄어요.","또 3이 줄어 <b>3</b>이에요.","B에서 <b>0</b>. 핀과 롤러 끝이라 맞아요."][S.g]}</p>`,
       r:`앞에 적은 모멘트 그림은 당겨지는 쪽, 곧 아래에 그렸어요.`,
       scene:S=>{ const g=S.g; return {B:[...base(),graph("sfd",4,V,{z:-50,k:4,color:"var(--acc-l)",upto:g}),graph("bmd",4,M,{z:-110,k:-10,upto:g})],L:[...tags(),T("s",-200,-20,"전단력","mute",-6,40),T("t",-200,-130,"모멘트","mute",14,40),...(g?[T("m",X(g),-110-M(g)*10,M(g)+"","sun",24)]:[])],V:[[-240,0,-240],[220,0,180]]}; }},
      {n:"PL÷4",k:"직접 해보기",h:"가운데 하중이 가장 힘들어요",
       b:`<p>가운데 하중 P는 반력이 P÷2예요. 거리 L÷2를 곱하면 가운데 모멘트 <b>P × L ÷ 4</b>예요.</p>`,
       c:S=>ctl(range("하중 P","pp",S.pp,4,16,4,S.pp+"kN","4","16")+pickN("길이 L","L",[2,4,6,8],S.L,"m"))+`<p>${S.pp} × ${S.L} ÷ 4 = <b>${S.pp*S.L/4}kN·m</b></p>`,
       scene:S=>{ const w=S.L*25+60, m=S.pp*S.L/4; return {B:[beam(-w,w),sup("A",-w),sup("B",w,0),arr("P",0,26+S.pp*4),graph("bmd",2,t=>m*(1-Math.abs(t-1)),{z:-30,k:-4,x0:-w,wid:2*w})],L:[T("p",0,88+S.pp*4,S.pp+"kN","sun",-20),T("m",0,-30-m*4,m+"kN·m","sun",26),T("l",w+45,51,S.L+"m","mute")],V:[[-320,0,-130],[320,0,190]]}; }},
      {n:"퍼진 하중",k:"직접 해보기",h:"고르게 누르면 wL²÷8",
       b:`<p>1m마다 w로 고르게 누르면 전체는 w × L이에요. 가운데 모멘트는 <b>w × L × L ÷ 8</b>이에요.</p>`,
       c:S=>ctl(range("1m마다 w","w",S.w,2,8,2,S.w+"kN","2","8")+range("길이 L","wl",S.wl,2,6,2,S.wl+"m","2m","6m"))+`<p>${S.w} × ${S.wl} × ${S.wl} ÷ 8 = <b>${S.w*S.wl*S.wl/8}kN·m</b>. 그림은 둥근 곡선이에요.</p>`,
       scene:S=>{ const w=S.wl*30+60, m=S.w*S.wl*S.wl/8; return {B:[beam(-w,w),sup("A",-w),sup("B",w,0),...seq(7,i=>arr("u"+i,-w+20+i*(2*w-40)/6,16+S.w*5)),graph("bmd",2,t=>m*t*(2-t),{z:-30,k:-3,x0:-w,wid:2*w})],L:[T("p",0,78+S.w*5,S.w+"kN/m","sun",-20),T("m",0,-30-m*3,m+"kN·m","sun",26),T("l",w+45,51,S.wl+"m","mute")],V:[[-320,0,-180],[320,0,150]]}; }},
      {n:"가장 큰 곳",k:"직접 해보기",h:"모멘트가 가장 큰 자리를 찾아요",
       b:`<p>가장 큰 모멘트 자리가 보를 가장 튼튼히 할 곳이에요. <b>전단력의 부호가 바뀌는 곳</b>을 노려 보세요.</p>`,
       c:S=>{ const c=CASE[S.cs], v=c.V(S.f+.01), u=c.V(S.f-.01); return ctl(picks("하중","cs",["왼쪽이 무거움","오른쪽이 무거움","고르게 4kN/m"],S.cs)+range("살필 자리","f",S.f,0,4,.5,S.f+"m","A","B"))+`<p>${S.f===c.best?`<b>여기예요!</b> 전단력이 +에서 −로 바뀌고 모멘트는 ${c.M(S.f)}kN·m예요.`:(S.f<c.best?"전단력이 아직 +라 오른쪽으로 갈수록 모멘트가 커져요.":"전단력이 −라 모멘트가 줄어요. 왼쪽을 보세요.")}</p>`; },
       scene:S=>{ const c=CASE[S.cs], f=S.f; return {B:[...(c.P.length?base(c.P):[...base([]),...seq(7,i=>arr("u"+i,-180+i*60,34))]),graph("bmd",4,c.M,{z:-30,k:-8}),D("mk",[["l",[[X(f),62],[X(f),-30-c.M(f)*8]],f===c.best?"var(--acc)":"var(--sun-d)",5]],30)],L:[...(c.P.length?tags(c.P):[T("p",0,100,"4kN/m","sun",-20)]),T("m",X(f),-30-c.M(f)*8,num1(c.M(f))+"kN·m","sun",26,30)],V:[[-220,0,-150],[220,0,180]]}; }}
    ]};
})();

/* ═════════ 트러스: 절점법 ═════════ */
const TRUSSJOINT=(()=>{
  const {D,T,sup,arr,solve,truss,tone,kind,TEN,CMP}=ART.structure1Draw.kit;
  const N={A:[0,0],B:[8,0],C:[4,3]}, M=[["A","C"],["B","C"],["A","B"]], NAME=["왼쪽 빗막대","오른쪽 빗막대","아래 막대"];
  const at=k=>[-200+N[k][0]*50,62+N[k][1]*50], mid=i=>{ const a=at(M[i][0]), b=at(M[i][1]); return [(a[0]+b[0])/2,(a[1]+b[1])/2]; };
  const F=(P,H=0)=>solve(N,M,{C:[H,-P]},"A","B");
  const tri=(color,width)=>[sup("A",-200,1,{z:12}),sup("B",200,0,{z:12}),truss("tr",N,M,at,color,width)];
  const names=()=>["A","B","C"].map(k=>T("n"+k,at(k)[0],at(k)[1],k,"mute",k==="C"?-20:4,30));
  const forces=(f,show=[0,1,2])=>show.map(i=>T("f"+i,mid(i)[0],mid(i)[1],`${kind(f[i])} ${num1(Math.abs(f[i]))}`,f[i]<0?"bad":"ok",i===2?26:-14,30));
  const load=(P,show=true)=>show?[arr("P",0,70,{z:214})]:[];
  return {id:"truss-joints",title:"트러스: 점마다 힘 맞추기",sub:"점 하나씩 힘을 맞추면 모든 막대의 힘이 나와요.",legend:"청록은 당김, 빨강은 압축이에요. 값은 실제로 계산했어요.",key:"truss 절점법 인장 압축 부재력 핀",
    init:()=>({step:0,mb:0,g:-1,fa:0,fb:0,k:0,P:12,Q:12,thick:0,dir:0}),
    enter:S=>{ S.g=-1; S.fa=S.fb=S.k=0; }, changed:(S,k)=>{ if(k==="mb") S.g=-1; },
    acts:{solve1:S=>{ S.k=(S.k+1)%4; }},
    goals:[["트러스의 모양",0],["당김과 압축 판정",1],["한 점의 균형",2],["절점 하나씩 풀기",3],["먼저 한계에 가는 막대",5],["옆에서 미는 하중",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["막대","3개",0],["핀 점","3개",0]];
      if(s===1) return [["고른 막대",NAME[S.mb],0],["판정",S.g<0?"?":S.g===(S.mb===2?0:1)?"맞아요":"다시",1]];
      if(s===2) return [["세로 남는 힘",6-S.fa*3/5+"kN",1],["가로 남는 힘",num1(S.fb-S.fa*4/5)+"kN",1]];
      if(s===3) return [["하중","12kN",0],["푼 단계",S.k+" / 3",1]];
      if(s===4) return [["빗막대 압축",S.P*5/6+"kN",1],["아래 당김",S.P*2/3+"kN",1]];
      if(s===5){ const L=S.thick?40:20; return [["빗막대",pct(S.Q*5/6/L),1],["아래 막대",pct(S.Q*2/3/30),0]]; }
      return [["B 반력",S.dir?"위로 3kN":"위로 6kN",1],["A 반력",S.dir?"아래 3, 옆 8kN":"위로 6kN",1]]; },
    steps:[
      {n:"트러스",k:"개념",h:"곧은 막대를 핀으로 이어요",
       b:`<p>막대 끝을 핀으로 이은 뼈대가 <b>트러스</b>예요. 핀이라 막대가 돌 수 있어도 세모는 모양이 안 바뀌어요.</p><p>힘은 점에만 걸린다고 봐요.</p>`,
       r:`build 앱의 세모 뼈대를 여기서는 숫자로 풀어요. 지붕과 다리에 많이 써요.`,
       scene:()=>({B:[...tri(()=>"var(--acc-l)"),...load(12)],L:[...names(),T("p",0,284,"12kN","sun",-20),T("s",0,62,"8m","mute",28,30),T("h",0,137,"높이 3m","mute",0,30)]})},
      {n:"당김 압축",k:"직접 해보기",h:"막대는 당기거나 누르기만 해요",
       b:`<p>양 끝이 핀이고 중간에 하중이 없으면 막대는 길이 방향 힘만 받아요. 늘어나려 하면 <b>당김</b>, 줄어들려 하면 <b>압축</b>이에요.</p>`,
       c:S=>ctl(picks("막대","mb",NAME,S.mb)+picks("어느 쪽?","g",["당김","압축"],S.g))+`<p>${S.g<0?"꼭대기가 눌리면 그 막대가 늘까요, 줄까요?":S.g!==(S.mb===2?0:1)?"다시 봐요. 아래 막대를 빼면 두 발이 벌어져요.":S.mb===2?"맞아요. 벌어지는 두 발을 <b>붙잡아</b> 당겨져요.":"맞아요. 위에서 눌려 <b>압축</b>이에요."}</p>`,
       scene:S=>{ const ok=S.g===(S.mb===2?0:1); return {B:[...tri(i=>i!==S.mb?"var(--ink3)":ok?(i===2?TEN:CMP):"var(--sun)",i=>i===S.mb?16:9),...load(12)],L:[...names(),T("p",0,284,"12kN","sun",-20),T("q",mid(S.mb)[0],mid(S.mb)[1],ok?(S.mb===2?"당김":"압축"):"?","sun",S.mb===2?26:-16,30)]}; }},
      {n:"한 점",k:"직접 해보기",h:"점 A의 힘을 직접 맞춰요",
       b:`<p>점도 가만히 있으니 <b>힘의 합이 0</b>이에요. 빗막대 힘의 3/5은 아래로, 4/5는 옆으로 가요. 반력은 6kN이에요.</p>`,
       c:S=>ctl(range("빗막대가 미는 힘","fa",S.fa,0,15,5,S.fa+"kN","0","15")+range("아래 막대가 당기는 힘","fb",S.fb,0,12,4,S.fb+"kN","0","12"))+`<p>${S.fa!==10?`세로: 위 6, 아래 ${S.fa*3/5}. 먼저 빗막대를 맞춰요.`:S.fb!==8?"세로는 맞았어요. 옆으로 8kN을 잡아 줘요.":"<b>가로세로 모두 0.</b> 점이 멈췄어요."}</p>`,
       scene:S=>{ const o=[-60,40], v=(dx,dz,f)=>[o[0]+dx*f*11,o[1]+dz*f*11], rod=(a,c)=>["l",[o,a],c,9]; return {B:[D("j",[rod([o[0]+200,o[1]+150],"var(--line2)"),rod([o[0]+230,o[1]],"var(--line2)"),["c",o,13,"#fff"]])],W:[{p:[[o[0],0,o[1]-90],[o[0],0,o[1]-18]],tone:"solid thick",arrow:1},...(S.fa?[{p:[[...[v(.8,.6,S.fa)[0],20,v(.8,.6,S.fa)[1]]],[o[0],20,o[1]]],tone:"bad thick",arrow:1}]:[]),...(S.fb?[{p:[[o[0],30,o[1]],[v(1,0,S.fb)[0],30,o[1]]],tone:"acc thick",arrow:1}]:[])],L:[T("r",o[0],o[1]-90,"반력 6","ok",20),T("a",v(.8,.6,15)[0],v(.8,.6,15)[1],`빗막대 ${S.fa}`,"bad",-24),T("b",o[0]+190,o[1],`아래 ${S.fb}`,"",36,30)],V:[[o[0]-60,0,o[1]-110],[o[0]+240,0,o[1]+190]]}; }},
      {n:"차례로",k:"직접 해보기",h:"반력부터, 그다음 점마다",
       b:`<p>하중이 가운데라 반력은 6kN씩이에요. 모르는 힘이 둘 이하인 점부터 풀어요.</p>`,
       c:S=>ctl(act("solve1",["점 A 세로 풀기","점 A 가로 풀기","점 B 풀기","처음부터"][S.k]))+`<p>${["반력: 12 ÷ 2 = <b>6kN</b>씩","A 세로: 빗막대 × 3/5 = 6 → <b>10kN 압축</b>","A 가로: 10 × 4/5 = <b>8kN 당김</b>","B도 똑같이 빗막대 <b>10kN 압축</b>. 끝이에요."][S.k]}</p>`,
       r:`이 방법이 절점법이에요. 절점은 막대가 만나는 점이에요.`,
       scene:S=>{ const f=F(12), show=[[],[0],[0,2],[0,1,2]][S.k]; return {B:[...tri(i=>show.includes(i)?tone(f[i]):"var(--ink3)"),...load(12),arr("RA",-200,50,{z:-42,up:1,m:"green"}),arr("RB",200,50,{z:-42,up:1,m:"green"})],L:[...names(),T("p",0,284,"12kN","sun",-20),T("ra",-200,-42,"6kN","ok",26),T("rb",200,-42,"6kN","ok",26),...forces(f,show)]}; }},
      {n:"색으로",k:"직접 해보기",h:"하중을 키우면 함께 커져요",
       b:`<p>꼭대기 하중을 바꿔 보세요. 막대가 굵을수록 힘이 커요.</p>`,
       c:S=>ctl(range("꼭대기 하중","P",S.P,6,30,6,S.P+"kN","6","30"))+`<p>빗막대는 하중의 5/6, 아래 막대는 2/3예요. 하중이 두 배면 막대 힘도 <b>두 배</b>예요.</p>`,
       r:`누르는 막대는 가늘고 길면 휘기 쉬워서 당기는 막대보다 굵게 하는 일이 많아요.`,
       scene:S=>{ const f=F(S.P); return {B:[...tri(i=>tone(f[i]),i=>6+Math.abs(f[i])*.6),...load(S.P)],L:[...names(),T("p",0,284,S.P+"kN","sun",-20),...forces(f)]}; }},
      {n:"먼저 한계",k:"직접 해보기",h:"어느 막대가 먼저 다칠까요?",
       b:`<p>예를 들어 빗막대는 압축 20kN, 아래 막대는 당김 30kN까지 견딘다고 해요.</p>`,
       c:S=>{ const L=S.thick?40:20, c=S.Q*5/6, t=S.Q*2/3; return ctl(range("하중","Q",S.Q,6,48,6,S.Q+"kN","6","48")+picks("빗막대","thick",["그대로 20","굵게 40"],S.thick))+`<p>압축 ${c} / ${L}, 당김 ${t} / 30. ${c>L&&t>30?"<b>두 곳 모두</b> 넘었어요.":c>L?"<b>빗막대가 먼저</b> 넘었어요.":t>30?"<b>아래 막대</b>가 넘었어요.":"아직 모두 버텨요."}</p>`; },
       r:`막대 하나라도 넘으면 뼈대 전체가 위험해요. 견디는 값은 예시예요.`,
       scene:S=>{ const L=S.thick?40:20, f=F(S.Q), over=[Math.abs(f[0])>L,Math.abs(f[1])>L,f[2]>30]; return {B:[...tri(i=>over[i]?"var(--sun)":tone(f[i]),i=>i<2&&S.thick?18:10),...load(S.Q)],L:[...names(),T("p",0,284,S.Q+"kN","sun",-20),...[0,2].map(i=>T("o"+i,mid(i)[0],mid(i)[1],over[i]?"한계 넘음":"버팀",over[i]?"bad":"ok",i===2?26:-14,30))]}; }},
      {n:"옆에서",k:"직접 해보기",h:"힘의 방향이 바뀌면요?",
       b:`<p>바람처럼 꼭대기를 <b>옆으로 8kN</b> 밀어 봐요. 같은 막대가 당김에서 압축으로 바뀌기도 해요.</p>`,
       c:S=>ctl(picks("하중 방향","dir",["위에서 12kN","옆에서 8kN"],S.dir))+`<p>${S.dir?"왼쪽 빗막대는 <b>당김 5</b>, 오른쪽은 <b>압축 5</b>예요. 옆힘 8kN은 핀 A가 받아요.":"양쪽 빗막대가 똑같이 <b>압축 10</b>이에요."}</p>`,
       r:`바람과 지진은 방향이 바뀌어서, 막대는 두 경우를 모두 견뎌야 해요.`,
       scene:S=>{ const f=S.dir?F(0,8):F(12); return {B:[...tri(i=>tone(f[i])),...load(12,!S.dir)],W:S.dir?[{p:[[-90,0,212],[-10,0,212]],tone:"sun thick",arrow:1}]:[],L:[...names(),T("p",S.dir?-90:0,S.dir?212:284,S.dir?"8kN":"12kN","sun",-20),...forces(f)],V:[[0,0,290],[-200,0,0]]}; }}
    ]};
})();

/* ═════════ 트러스: 단면법 ═════════ */
const TRUSSCUT=(()=>{
  const {D,T,sup,arr,solve,truss,tone,TEN,CMP,ZERO}=ART.structure1Draw.kit;
  const M=[["A","E"],["A","B"],["B","E"],["E","F"],["E","C"],["B","C"],["C","F"],["F","D"],["C","D"]], NM=["AE","AB","BE","EF","EC","BC","CF","FD","CD"];
  const nodes=h=>({A:[0,0],B:[4,0],C:[8,0],D:[12,0],E:[4,h],F:[8,h]});
  const roof={A:[0,0],B:[6,0],C:[12,0],T:[6,4.5],E:[3,2.25],G:[9,2.25]}, RM=[["A","E"],["E","T"],["T","G"],["G","C"],["A","B"],["B","C"],["T","B"],["E","B"],["G","B"]];
  const F=(loads,h=3)=>solve(nodes(h),M,loads,"A","D");
  const at=(N)=>k=>[-240+N[k][0]*40,60+N[k][1]*40];
  const br=(color,{h=3,N=nodes(h),width,mem=M}={})=>[sup("A",-240,1,{z:10}),sup("D",at(N)("D")[0],0,{z:at(N)("D")[1]-50}),truss("tr",N,mem,at(N),color,width)];
  const load=(k,v,h=3,id="P")=>{ const [x,z]=at(nodes(h))(k); return arr(id,x,26+v*1.6,{z:z+8,cy:0}); };
  const tag=(id,m,text,tn="",h=3,dy=0,ty=30)=>{ const a=at(nodes(h))(m[0]), b=at(nodes(h))(m[1]); return T(id,(a[0]+b[0])/2,(a[1]+b[1])/2,text,tn,dy,ty); };
  const names=(h=3)=>Object.keys(nodes(h)).map(k=>{ const [x,z]=at(nodes(h))(k); return T("n"+k,x,z,k,"mute",z>70?-18:22,30); });
  const CUT=[[0,1],[3,4,5],[7,8]];
  const ASK=[["윗막대 EF","C점에서 돌림: A × 8 − P × 4 = EF × 3",3,"C"],["아래 막대 BC","E점에서 돌림: A × 4 = BC × 3",5,"E"]];
  return {id:"truss-cut",title:"트러스: 잘라서 한 번에 풀기",sub:"원하는 막대만 골라 한 번에 구해요.",legend:"청록은 당김, 빨강은 압축, 회색은 힘이 0이에요.",key:"단면법 영부재 0부재 지붕 트러스 다리 트러스 깊이",
    init:()=>({step:0,cut:1,ask:0,P:18,pos:0,rm:0,shape:0,h:3}),
    goals:[["세 막대만 자르기",0],["돌림으로 구하기",1],["세로 힘으로 구하기",2],["힘이 0인 막대",3],["막대를 빼면",4],["높이와 막대 힘",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["잘린 막대",CUT[S.cut].length+"개",1]];
      if(s===1){ const i=ASK[S.ask%2][2]; return [["A 반력",S.P*2/3+"kN",0],[NM[i],Math.abs(F({B:[0,-S.P]})[i])+"kN",1]]; }
      if(s===2) return [["A 반력",S.P*2/3+"kN",0],["EC 압축",S.P*5/9+"kN",1]];
      if(s===3) return [["BE의 힘",Math.abs(F({["BEC"[S.pos]]:[0,-18]})[2])+"kN",1]];
      if(s===4) return [["남은 막대",9-(S.rm?1:0)+"개",0],["상태",S.rm?"무너짐":"안정",1]];
      if(s===5) return [["전체 하중","18kN",0],["가장 큰 압축","15kN",1]];
      return [["EF 압축",num1(24/S.h)+"kN",1],["BC 당김",num1(48/S.h)+"kN",1]]; },
    steps:[
      {n:"자르기",k:"직접 해보기",h:"막대 셋까지만 잘라요",
       b:`<p>트러스를 둘로 잘라 한쪽만 보는 게 <b>단면법</b>이에요. 평면에서 균형 식은 셋이라, 모르는 힘은 <b>셋까지</b> 풀려요.</p>`,
       c:S=>ctl(picks("자를 칸","cut",["왼쪽 칸","가운데 칸","오른쪽 칸"],S.cut))+`<p>잘린 막대는 <b>${CUT[S.cut].map(i=>NM[i]).join(", ")}</b>예요. 가운데를 지나면 점을 하나씩 풀지 않고 바로 구해요.</p>`,
       r:`긴 다리에서 가운데 막대 하나만 확인할 때 빠른 방법이에요.`,
       scene:S=>{ const x=-160+S.cut*160; return {B:br(i=>CUT[S.cut].includes(i)?"var(--sun)":"var(--acc-l)"),W:[{p:[[x,20,20],[x,20,220+S.cut*50]],tone:"bad"}],L:[...names(),T("c",x,230+S.cut*50,"자르는 선","bad",-18,20)],V:[[-260,0,0],[260,0,350]]}; }},
      {n:"돌림으로",k:"직접 해보기",h:"두 막대가 만나는 점에서 돌려요",
       b:`<p>왼쪽 토막만 봐요. 다른 두 막대가 <b>지나는 점</b>에서 돌림을 재면 식에 힘 하나만 남아요. 칸 4m, 높이 3m예요.</p>`,
       c:S=>ctl(picks("구할 막대","ask",["EF","BC"],S.ask%2)+range("B의 하중 P","P",S.P,9,36,9,S.P+"kN","9","36"))+`<p>${ASK[S.ask%2][1]}<br>${S.ask%2?`${S.P*2/3} × 4 ÷ 3 = <b>${S.P*8/9}kN 당김</b>`:`(${S.P*2/3}×8 − ${S.P}×4) ÷ 3 = <b>${S.P*4/9}kN 압축</b>`}</p>`,
       scene:S=>{ const [, ,i,pt]=ASK[S.ask%2], f=F({B:[0,-S.P]}), [px,pz]=at(nodes(3))(pt); return {B:[...br(j=>j===i?tone(f[j]):[3,4,5].includes(j)?"var(--sun)":[6,7,8].includes(j)?"var(--line2)":"var(--acc-l)"),load("B",S.P),D("pt",[["c",[px,pz],14,"var(--sun)"]],8)],L:[...names(),T("p",-150,60,S.P+"kN","sun"),tag("q",M[i],`${NM[i]} ${Math.abs(f[i])}`,f[i]<0?"bad":"ok",3,i===3?-16:26,i===5?0:30)],V:[[0,0,240]]}; }},
      {n:"세로 힘",k:"직접 해보기",h:"빗막대는 세로 힘으로 구해요",
       b:`<p>윗줄과 아랫줄은 가로라서 세로 힘이 없어요. 남는 세로 힘은 <b>빗막대 EC</b>가 맡아요. 길이 5 중 세로가 3이에요.</p>`,
       c:S=>ctl(range("B의 하중 P","P",S.P,9,36,9,S.P+"kN","9","36"))+`<p>A는 ${S.P*2/3}, 하중은 ${S.P}. 모자란 ${S.P/3}kN을 EC의 3/5이 메워요.<br>EC = ${S.P/3} × 5 ÷ 3 = <b>${S.P*5/9}kN 압축</b></p>`,
       r:`가로 힘까지 더해 0인지 보면 검산이 돼요.`,
       scene:S=>{ const f=F({B:[0,-S.P]}); return {B:[...br(j=>j===4?CMP:[3,5].includes(j)?tone(f[j]):[6,7,8].includes(j)?"var(--line2)":"var(--acc-l)",{width:j=>j===4?16:10}),load("B",S.P),arr("RA",-240,26+S.P*1.6,{z:-40-S.P*1.6,up:1,m:"green"})],L:[...names(),T("p",-150,60,S.P+"kN","sun"),T("a",-240,-40-S.P*1.6,S.P*2/3+"kN","ok",24),tag("q",M[4],`EC ${S.P*5/9}`,"bad",3,-14)],V:[[0,0,240],[-240,0,-100]]}; }},
      {n:"0 막대",k:"직접 해보기",h:"힘이 0인 막대를 찾아요",
       b:`<p>점 B에는 일직선인 두 막대와 세로 막대 BE가 있어요. B에 하중이 없으면 BE는 어떨까요? 하중을 옮겨 보세요.</p>`,
       c:S=>ctl(picks("18kN을 거는 점","pos",["B","E","C"],S.pos))+`<p>${S.pos?"B에 하중이 없으니 위아래로 맞설 힘이 없어요. BE는 <b>0</b>이에요.":"B의 하중 18kN을 BE가 <b>당겨서</b> 받아요."}</p>`,
       r:`0인 막대도 다른 하중에서는 일해요. 긴 막대가 휘지 않게 잡아 주기도 해서 함부로 빼지 않아요.`,
       scene:S=>{ const k="BEC"[S.pos], f=F({[k]:[0,-18]}), [x,z]=at(nodes(3))(k); return {B:[...br(i=>tone(f[i]),{width:i=>i===2?16:10}),arr("P",x,55,{z:z+8})],L:[...names(),T("p",x,z+63,"18kN","sun",-20),tag("q",M[2],`BE ${Math.abs(f[2])}`,f[2]?"ok":"",3,16)],V:[[0,0,260]]}; }},
      {n:"하나 빼기",k:"직접 해보기",h:"막대 하나를 빼면 어떻게 될까요?",
       b:`<p>이 트러스는 꼭 필요한 막대만 있어요. 하나를 빼면 네모가 생겨 <b>모양이 무너져요</b>.</p>`,
       c:S=>ctl(picks("뺄 막대","rm",["빼지 않음","빗막대 EC","아래 BC"],S.rm))+`<p>${["세모로만 되어 있어 모양이 그대로예요.","가운데 네모가 <b>비스듬히 찌그러져요</b>.","두 덩어리가 벌어지며 <b>가운데가 처져요</b>."][S.rm]}</p>`,
       r:`그림은 크게 과장했어요. 실제 뼈대는 이음이 조금 버티지만 그것에 기대지 않아요.`,
       scene:S=>{ const N=nodes(3); if(S.rm===1){ N.B=[4,-1.4]; N.E=[4,1.6]; N.C=[8,-.3]; N.F=[8,2.7]; } if(S.rm===2){ N.B=[3.8,-1]; N.C=[8.8,-1.3]; N.E=[4.5,1.9]; N.F=[8,1.7]; N.D=[12.6,0]; } const gone=[-1,4,5][S.rm], mem=M.filter((_,i)=>i!==gone); return {B:[...br(()=>S.rm?"var(--sun)":"var(--acc-l)",{N,mem}),load("B",18)],L:[T("p",at(N)("B")[0],123,"18kN","sun",-20),T("s",0,-10,S.rm?"무너져요":"버텨요",S.rm?"bad":"ok",30,30)],V:[[-260,0,-30],[270,0,240]]}; }},
      {n:"지붕과 다리",k:"직접 해보기",h:"모양이 달라도 푸는 법은 같아요",
       b:`<p>둘 다 폭 12m, 하중은 합쳐 18kN이에요. 막대 색과 굵기를 비교해 보세요.</p>`,
       c:S=>ctl(picks("모양","shape",["다리 트러스","지붕 트러스"],S.shape))+`<p>${S.shape?"지붕은 <b>빗면이 압축</b>, 아래 막대가 당김이에요. 가장 큰 힘은 처마 쪽에 생겨요.":"다리는 윗줄과 끝 빗막대가 <b>압축</b>, 아랫줄이 당김이에요. 좌우가 같으면 가운데 빗막대는 0이에요."}</p>`,
       r:`어느 모양이 낫다기보다 지붕 물매, 다리 밑 공간 같은 조건에 맞춰 골라요.`,
       scene:S=>{ if(!S.shape){ const f=F({B:[0,-9],C:[0,-9]}); return {B:[...br(i=>tone(f[i]),{width:i=>6+Math.abs(f[i])*.5}),load("B",9),load("C",9,3,"Q")],L:[T("p",-150,60,"9kN","sun"),T("q",150,60,"9kN","sun"),tag("e",M[0],"15","bad",3,-14),tag("t",M[3],"12","bad",3,-18),tag("b",M[5],"12","ok",3,26)],V:[[0,0,260]]}; } const f=solve(roof,RM,{E:[0,-6],T:[0,-6],G:[0,-6]},"A","C"), a=at(roof), mid=(i,o)=>{ const p=a(RM[i][0]), q=a(RM[i][1]); return T(o,(p[0]+q[0])/2,(p[1]+q[1])/2,String(Math.abs(f[i])),f[i]<0?"bad":"ok",i===4?26:-14,30); }; return {B:[sup("A",-240,1,{z:10}),sup("D",240,0,{z:10}),truss("tr",roof,RM,a,i=>tone(f[i]),i=>6+Math.abs(f[i])*.5),...["E","T","G"].map((k,i)=>arr(["P","Q","Rr"][i],a(k)[0],36,{z:a(k)[1]+8}))],L:[...["E","T","G"].map((k,i)=>T(["p","q","rr"][i],a(k)[0],a(k)[1]+44,"6kN","sun",-20)),mid(0,"e"),mid(4,"b"),mid(6,"t")],V:[[0,0,300]]}; }},
      {n:"높이",k:"직접 해보기",h:"높을수록 윗줄과 아랫줄이 편해요",
       b:`<p>B에 18kN을 걸고 트러스 높이를 바꿔요. 돌림은 그대로인데 <b>받쳐 주는 팔</b>이 길어져요.</p>`,
       c:S=>ctl(range("높이","h",S.h,2,6,1,S.h+"m","낮게","높게"))+`<p>EF = 24 ÷ ${S.h} = <b>${num1(24/S.h)}kN</b>, BC = 48 ÷ ${S.h} = <b>${num1(48/S.h)}kN</b></p>`,
       r:`대신 세로와 빗막대가 길어져 재료가 늘고 누르는 막대는 휘기 쉬워져요.`,
       scene:S=>{ const h=S.h, f=F({B:[0,-18]},h); return {B:[...br(i=>tone(f[i]),{h,width:i=>5+Math.abs(f[i])*.45}),arr("P",-80,55,{z:68})],L:[T("p",-150,55,"18kN","sun"),tag("t",M[3],`EF ${num1(24/h)}`,"bad",h,-20),tag("b",M[5],`BC ${num1(48/h)}`,"ok",h,28),T("h",240,60+h*20,`높이 ${h}m`,"mute",0,30)],V:[[0,0,320],[-260,0,0]]}; }}
    ]};
})();

/* ═════════ 받침이 많은 보 ═════════ */
const CONTBEAM=(()=>{
  const {D,T,sup,arr,solve,truss,tone,graph}=ART.structure1Draw.kit;
  // 8m 보, 8kN/m. 처진 모양은 눈에 보이게 크게 그려요
  const X=x=>-240+x*60;
  const simple=x=>{ const t=x/8; return 16/5*(t-2*t**3+t**4); };              // 가운데 1
  const two=x=>{ const t=(x<=4?x:8-x)/4; return t-3*t**3+2*t**4; };            // 두 칸 보의 모양
  const shape=(f,color="var(--acc-l)",id="bm")=>{ const a=seq(33,i=>[X(i/4),51-f(i/4)]); return D(id,[["l",a,"var(--outline)",20],["l",a,color,15]]); };
  const loads=(f=()=>0)=>seq(9,i=>arr("u"+i,X(i),34,{z:63-f(i)}));
  const sups=(mid,dz=0,ends=[1,1])=>[...(ends[0]?[sup("A",X(0))]:[]),...(mid?[sup("M",X(4),0,{z:-dz})]:[]),...(ends[1]?[sup("B",X(8),0)]:[])];
  const w8=T=>T("w",0,112,"8kN/m","sun",-20);
  const M3=x=>x<=4?12*x-4*x*x:12*(8-x)-4*(8-x)**2;
  const SQ={A:[0,0],B:[4,0],C:[4,3],E:[0,3]};
  return {id:"continuous-beam",title:"받침이 많은 보",sub:"받침을 더하면 편해지지만, 풀이는 어려워져요.",legend:"처진 모양은 눈에 보이게 크게 그렸어요. 값은 계산했어요.",key:"연속보 부정정 침하 여유 구조 가새",
    init:()=>({step:0,n:0,n2:0,w:8,x:2,R:0,s:0,lost:0,br:0}),
    goals:[["둘과 셋 비교",0],["줄어드는 모멘트",1],["위가 당겨지는 곳",2],["처짐을 같이 쓰기",3],["받침 침하",4],["여유 있는 구조",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["받침",S.n+2+"개",0],["가장 큰 처짐",S.n?"약 1/39":"1",1]];
      if(s===1) return [["가장 큰 모멘트",(S.n2?2*S.w:8*S.w)+"kN·m",1]];
      if(s===2){ const m=M3(S.x); return [["모멘트",num1(Math.abs(m))+"kN·m",1],["당겨지는 쪽",m>0?"아래":m<0?"위":"없음",1]]; }
      if(s===3) return [[S.R>40?"가운데 솟음":"가운데 처짐",num1(Math.abs(40-S.R)/2)+"mm",1],["가운데 반력",S.R+"kN",0]];
      if(s===4) return [["가운데 반력",40-2*S.s+"kN",1],["끝 반력",12+S.s+"kN씩",0]];
      if(s===5) return [["상태",!S.lost?"평소":S.n?"버텨요":"떨어져요",1]];
      return [["대각 막대",[2,1,0][S.br]+"개",0],["상태",S.br===2?"무너짐":"안정",1]]; },
    steps:[
      {n:"둘과 셋",k:"직접 해보기",h:"가운데 받침을 하나 더 놓아요",
       b:`<p>8m 보에 1m마다 8kN이 눌러요. 받침이 둘인 보와 셋인 <b>연속보</b>를 비교해요.</p>`,
       c:S=>ctl(picks("받침 수","n",["둘","셋"],S.n))+`<p>${S.n?"4m짜리 두 칸이 돼요. 처짐이 <b>약 39분의 1</b>로 줄어요.":"8m를 혼자 건너느라 가운데가 크게 처져요."}</p>`,
       r:`긴 다리나 여러 칸 건물의 보는 받침 위를 끊지 않고 이어 만드는 일이 많아요.`,
       scene:S=>({B:[...sups(S.n),shape(S.n?x=>two(x)*4.5:x=>simple(x)*45),...loads(S.n?x=>two(x)*4.5:x=>simple(x)*45)],L:[w8(T),T("d",X(S.n?2:4),S.n?46:6,S.n?"조금 처짐":"크게 처짐","mute",44)],V:[[-260,0,-30],[260,0,150]]})},
      {n:"모멘트",k:"직접 해보기",h:"휘게 하는 힘이 확 줄어요",
       b:`<p>둘이면 <b>w × 8² ÷ 8</b>이에요. 셋이면 가장 큰 곳이 가운데 받침 위이고 <b>w × 4² ÷ 8</b>이에요.</p>`,
       c:S=>ctl(picks("받침 수","n2",["둘","셋"],S.n2)+range("1m마다 w","w",S.w,4,16,4,S.w+"kN","4","16"))+`<p>${S.n2?`${S.w} × 16 ÷ 8 = <b>${2*S.w}kN·m</b>. 둘일 때의 4분의 1이에요.`:`${S.w} × 64 ÷ 8 = <b>${8*S.w}kN·m</b>`}</p>`,
       scene:S=>{ const f=S.n2?x=>M3(x)*S.w/8:x=>S.w*x*(8-x)/2; return {B:[...sups(S.n2),shape(()=>0),...seq(9,i=>arr("u"+i,X(i),14+S.w*2.5,{z:62})),graph("bmd",8,f,{z:-30,k:-1.1,x0:-240,wid:480})],L:[T("w",0,76+S.w*2.5,S.w+"kN/m","sun",-20),T("m",S.n2?0:0,-30-(S.n2?-2*S.w:8*S.w)*1.1,(S.n2?2*S.w:8*S.w)+"kN·m","sun",S.n2?-20:26,30)],V:[[-260,0,-180],[260,0,150]]}; }},
      {n:"위가 당김",k:"직접 해보기",h:"받침 위에서는 거꾸로 휘어요",
       b:`<p>그림이 기준선 아래면 보 <b>아래</b>가, 위면 보 <b>위</b>가 당겨져요. 살필 자리를 옮겨 읽어 보세요.</p>`,
       c:S=>ctl(range("살필 자리","x",S.x,0,8,1,S.x+"m","왼쪽 끝","오른쪽 끝"))+`<p>${M3(S.x)>0?"아래로 처지며 휘어 <b>아래쪽</b>이 당겨져요.":M3(S.x)<0?"등을 세우듯 휘어 <b>위쪽</b>이 당겨져요.":"모멘트가 0이라 휘게 하는 힘이 없는 곳이에요."}</p>`,
       r:`콘크리트는 당김에 약해서, 가운데 받침 위에는 철근을 위쪽에 더 넣어요.`,
       scene:S=>{ const m=M3(S.x), z=-40-m*5; return {B:[...sups(1),shape(x=>two(x)*30),...loads(x=>two(x)*30),graph("bmd",8,M3,{z:-40,k:-5,x0:-240,wid:480}),D("mk",[["l",[[X(S.x),51],[X(S.x),z]],"var(--sun-d)",5]],30)],L:[w8(T),T("m",X(S.x),z,m?`${m>0?"아래":"위"} 당김 ${Math.abs(m)}`:"0",m<0?"bad":"sun",m<0?-20:26,30)],V:[[-260,0,-110],[260,0,150]]}; }},
      {n:"처짐 쓰기",k:"직접 해보기",h:"균형 식만으로는 모자라요",
       b:`<p>반력은 셋인데 세로와 돌림 식은 둘뿐이에요. 이때 <b>받침 자리는 안 내려간다</b>는 조건을 더해요.</p>`,
       c:S=>ctl(range("가운데에서 밀어 올리는 힘","R",S.R,0,56,4,S.R+"kN","0","56"))+`<p>${S.R<40?"아직 가운데가 처져 있어요. 더 밀어 올려요.":S.R>40?"너무 밀어서 <b>솟았어요</b>. 줄여 보세요.":"처짐이 0이에요. 반력은 <b>40kN</b>, 끝은 (64 − 40) ÷ 2 = 12kN씩이에요."}</p>`,
       r:`이렇게 균형 식만으로 못 푸는 구조를 부정정 구조라고 해요.`,
       scene:S=>{ const k=(40-S.R)/40, f=x=>simple(x)*45*k+(S.R/40)*two(x)*4; return {B:[sup("A",X(0)),sup("B",X(8),0),shape(f,S.R===40?"var(--sun)":"var(--acc-l)"),...loads(f),arr("RM",0,20+S.R,{z:41-45*k-20-S.R,up:1,m:"green"})],L:[w8(T),T("r",0,41-45*k-20-S.R,S.R+"kN","ok",24)],V:[[-260,0,-90],[260,0,150]]}; }},
      {n:"가라앉음",k:"직접 해보기",h:"받침이 내려가면 힘이 옮겨 가요",
       b:`<p>가운데 받침 아래 땅이 가라앉아요. 예로 정한 이 보는 1mm마다 가운데 반력이 2kN 줄어요.</p>`,
       c:S=>ctl(range("가라앉은 깊이","s",S.s,0,20,5,S.s+"mm","0","20mm"))+`<p>${!S.s?"처음에는 40kN이 가운데로 가요.":S.s===20?"가운데 반력이 <b>0</b>. 받침이 없는 것과 같아요. 가운데 모멘트는 아래 당김 64예요.":`끝 반력은 ${12+S.s}kN씩으로 늘고, 받침 위치의 모멘트는 ${Math.abs(4*(12+S.s)-64)}kN·m ${4*(12+S.s)>64?"아래":"위"} 당김이 돼요.`}</p>`,
       r:`그래서 연속보를 쓸 때는 받침이 고르게 버티도록 땅과 기초를 살펴요.`,
       scene:S=>{ const k=S.s/20, m=x=>(12+S.s)*Math.min(x,8-x)-4*Math.min(x,8-x)**2, f=x=>simple(x)*30*k+two(x)*6*(1-k); return {B:[...sups(1,k*30),shape(f),...loads(f),graph("bmd",8,m,{z:-60,k:-1.4,x0:-240,wid:480})],L:[w8(T),T("s",0,-30*k,`${S.s}mm`,S.s?"bad":"mute",0,60),T("m",0,-60-m(4)*1.4,`${Math.abs(m(4))}`,"sun",26,30)],V:[[-260,0,-170],[260,0,150]]}; }},
      {n:"하나 잃기",k:"직접 해보기",h:"가운데 받침이 사라진다면요?",
       b:`<p>사고로 받침 하나가 없어지는 경우를 견줘요. 끝 받침만 둘인 보와 셋인 보예요.</p>`,
       c:S=>ctl(picks("원래 받침","n",["둘","셋"],S.n)+picks("사고","lost",["없음","받침 하나 잃음"],S.lost))+`<p>${!S.lost?"둘인 보는 오른쪽, 셋인 보는 가운데 받침을 잃게 해 봐요.":S.n?"남은 둘이 받쳐요. 모멘트가 <b>16에서 64</b>로 커지니 보가 견딜 만큼 세야 해요.":"남은 받침 하나로는 돌림을 못 막아 <b>떨어져요</b>."}</p>`,
       scene:S=>{ const fall=S.lost&&!S.n, f=fall?x=>x*14:S.n?(S.lost?x=>simple(x)*45:x=>two(x)*5):x=>simple(x)*45; return {B:[...sups(S.n&&!S.lost,0,[1,!fall]),shape(f,fall?"var(--bad)":"var(--acc-l)"),...(fall?[]:loads(f))],L:[T("s",fall?120:0,fall?-30:112,fall?"떨어져요":"8kN/m",fall?"bad":"sun",fall?30:-20)],V:[[-260,0,-80],[260,0,150]]}; }},
      {n:"여유 막대",k:"직접 해보기",h:"없어도 서는 막대가 있어요",
       b:`<p>네모 뼈대에 대각 막대 둘을 X로 넣고 옆으로 8kN을 밀어요. 하나는 남는 <b>여유</b> 막대예요.</p>`,
       c:S=>ctl(picks("대각 막대","br",["둘 다","하나만","모두 뺌"],S.br))+`<p>${["둘이 힘을 나눠요. 얼마씩인지는 늘어나는 정도까지 따져야 알 수 있어요.","남은 하나가 <b>10kN 당김</b>으로 버텨요. 그래서 서 있어요.","핀으로 이은 네모는 <b>옆으로 눕고</b> 말아요."][S.br]}</p>`,
       r:`지진에 대비한 가새도 이렇게 X로 넣는 일이 있어요. 가느다란 막대는 주로 당길 때 일해요.`,
       scene:S=>{ const dx=S.br===2?1.6:0, N={A:[0,0],B:[4,0],C:[4+dx,3-dx*.25],E:[dx,3-dx*.25]}, mem=[["A","E"],["E","C"],["C","B"],["A","B"],...(S.br===0?[["A","C"],["B","E"]]:S.br===1?[["A","C"]]:[])], a=k=>[-160+N[k][0]*70,40+N[k][1]*70], f=S.br===1?solve(SQ,mem,{E:[8,0]},"A","B"):null; return {B:[sup("A",-160,1,{z:-8}),sup("B",120,1,{z:-8}),truss("tr",N,mem,a,i=>f?tone(f[i]):i>3?"var(--sun)":S.br===2?"var(--bad)":"var(--acc-l)")],W:[{p:[[a("E")[0]-90,0,a("E")[1]],[a("E")[0]-14,0,a("E")[1]]],tone:"sun thick",arrow:1}],L:[T("p",a("E")[0]-90,a("E")[1],"8kN","sun",-22),...(f?[T("d",-20,145,"당김 10","ok",-14,30)]:[])],V:[[-260,0,-20],[240,0,280]]}; }}
    ]};
})();
