/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";
/* ───────── 계산과 모양 도우미 ───────── */
const sum=a=>a.reduce((x,y)=>x+y,0), mean=a=>sum(a)/a.length, I=v=>Math.round(v), won=n=>Math.round(n).toLocaleString("ko-KR");
const f1=x=>(Math.round(x*10)/10).toFixed(1).replace(/\.0$/,""), f2=x=>x.toFixed(2), pc=x=>f1(x*100)+"%", pick=a=>a[Math.floor(Math.random()*a.length)], gap='<div style="height:8px"></div>';
const seeded=s=>()=>{ s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const gauss=(r=Math.random)=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r()), binom=(n,p)=>{ let k=0; for(let i=0;i<n;i++) if(Math.random()<p) k++; return k; };
// 표준정규분포에서 -z와 z 사이에 들 확률
const within=z=>{ const n=400, h=z/n; let s=0; for(let i=0;i<=n;i++) s+=Math.exp(-((i*h)**2)/2)*(i===0||i===n?1:i%2?4:2); return Math.min(1,2*s*h/3/Math.sqrt(2*Math.PI)); };
const bumpy=Array.from({length:54},(_,i)=>{ const a=i/54*2*Math.PI, r=.43+.07*Math.cos(9*a); return [Math.cos(a)*r,Math.sin(a)*r]; });
const ROUND={axis:"z",p:circleP(24)}, WRINKLE={axis:"z",p:bumpy}, COIN={axis:"y",p:circleP(20)}, MADE="숫자는 설명을 위해 만든 예시이고, 뽑기와 계산은 실제로 했어요.";
const disc=(id,x,y,o={})=>({id,x,y,z:0,w:34,d:34,h:14,...ROUND,...o});

/* ═════════ 1. 닮고 달라지는 이유 ═════════ */
const L1=(()=>{
  const G=["RR","Rr","rr"], BT=["AA","AO","BO","AB","OO"], norm=(a,b)=>[a,b].sort((p,q)=>(p===p.toUpperCase()?0:1)-(q===q.toUpperCase()?0:1)).join("");
  const cells=(a,b)=>[...a].flatMap(p=>[...b].map(q=>norm(p,q))), big=g=>/[A-Z]/.test(g);
  const blood=g=>{ const s=new Set(g.replace(/O/g,"")); return s.size===2?"AB":s.size?[...s][0]:"O"; }, bloodG=(a,b)=>[...a].flatMap(p=>[...b].map(q=>[p,q].sort().join("")));
  const DIH=["RY","Ry","rY","ry"], MODE=[["RrYy","RrYy"],["RrYy","rryy"]], gam=g=>[g[0],g[1]].flatMap(a=>[g[2],g[3]].map(b=>a+b)), KIND=["둥글고 노란","둥글고 초록","주름지고 노란","주름지고 초록"];
  const dih=S=>{ const n=[0,0,0,0], [m,f]=MODE[S.tw].map(gam), c=m.flatMap(a=>f.map(b=>{ const r=a[0]==="r"&&b[0]==="r", y=a[1]==="y"&&b[1]==="y", k=r*2+y*1; n[k]++; return {r,y}; })); return {n,c,m,f}; };
  const pea=(id,x,y,s,wr,tone="sun",o={})=>({id,x,y,z:0,w:s,d:s,h:22,tone,...(wr?WRINKLE:ROUND),...o});
  const grid=(S,gs,draw)=>{ const A=gs[0], Bb=gs[1], B=[]; [...A].forEach((g,i)=>B.push({id:"ma"+i,x:-70,y:-50+i*108,z:0,w:52,d:88,h:14,top:g,ts:28,tone:big(g)&&g!=="O"?"dark":""})); [...Bb].forEach((g,j)=>B.push({id:"fa"+j,x:0+j*108,y:-124,z:0,w:88,d:52,h:14,top:g,ts:28,tone:big(g)&&g!=="O"?"dark":""})); for(let k=0;k<4;k++) B.push({id:"cell"+k,x:k%2*108,y:-50+(k>>1)*108,z:0,w:98,d:98,h:6},draw(k,9+k%2*108,-41+(k>>1)*108)); return B; };
  return {id:"mendel",title:"닮고 달라지는 이유",sub:"완두의 유전자를 짝지어 보며 자식에게 무엇이 나올지 세어 봐요.",legend:"R은 둥근 씨, r는 주름진 씨를 만드는 유전자예요.",
    init:()=>({step:0,a:1,b:1,n:[0,0],tw:0,p:.1,ba:1,bb:2}), enter:S=>{ S.n=[0,0]; S.a=S.b=1; S.p=.1; },
    acts:{sow:S=>{ if(S.n[0]+S.n[1]>=400) S.n=[0,0]; for(let i=0;i<20;i++) S.n[norm(pick("Rr"),pick("Rr"))==="rr"?1:0]++; }, grow:S=>{ if(S.n[0]+S.n[1]>=400) return false; S.n[norm(pick("Rr"),pick("Rr"))==="rr"?1:0]++; }},
    goals:[["부모에게서 하나씩 받는 유전자",0],["퍼넷 표로 비율 세기",1],["3 : 1이 나오는 까닭",2],["9 : 3 : 3 : 1",3],["우성은 좋다는 뜻이 아니에요",4],["혈액형이 정해지는 방법",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["부모","RR × rr",0],["자식","모두 Rr",1]]; if(s===1){ const c=cells(G[S.a],G[S.b]), k=c.filter(big).length; return [["둥근 씨",`${k} / 4`,1],["주름진 씨",`${4-k} / 4`,0]]; } if(s===2){ const t=S.n[0]+S.n[1]; return [["둥근 씨",S.n[0]+"개",0],["주름진 씨",S.n[1]+"개",0],["비율",S.n[1]?`${f2(S.n[0]/S.n[1])} : 1`:"–",1]]; }
      if(s===3){ const n=dih(S).n; return [["비율",n.join(" : "),1]]; } if(s===4) return [["우성 유전자의 비율",pc(S.p),0],["우성 모습인 사람",pc(1-(1-S.p)**2),1]]; const c=bloodG(BT[S.ba],BT[S.bb]).map(blood); return [["나올 수 있는 혈액형",["A","B","AB","O"].filter(t=>c.includes(t)).join(", "),1]]; },
    steps:[
      {n:"하나씩 받기",k:"개념",h:"유전자는 부모에게서 하나씩 와요",
       b:`<p>완두 씨의 모양을 정하는 유전자는 <b>두 개가 한 짝</b>이에요. 부모는 그중 하나씩만 자식에게 줘요.</p><p>둥근 RR와 주름진 rr 사이의 자식은 모두 Rr예요. R 하나만 있어도 둥글어서, R를 <b>우성</b>, r를 <b>열성</b>이라고 해요.</p>`,
       r:`R와 r처럼 한 유전자의 서로 다른 형태를 대립유전자라고 해요. 여기서는 줄여서 유전자라고 불러요.`,
       scene:()=>({B:[pea("p1",-220,-130,96,0,"sun",{top:"RR",ts:30}),pea("p2",60,-130,96,1,"sun",{top:"rr",ts:30}),pea("kid",-80,70,96,0,"sun",{top:"Rr",ts:30}),{id:"g1",x:-110,y:-40,z:0,w:46,d:46,h:18,top:"R",ts:28,tone:"dark"},{id:"g2",x:10,y:-40,z:0,w:46,d:46,h:18,top:"r",ts:28}],
         W:[{p:[[-160,-30,2],[-118,-18,2]],tone:"solid",arrow:1},{p:[[96,-30,2],[62,-18,2]],tone:"solid",arrow:1},{p:[[-82,10,2],[-60,62,2]],tone:"solid",arrow:1},{p:[[28,10,2],[0,62,2]],tone:"solid",arrow:1}],L:[{id:"a",x:-172,y:-82,z:22,dy:-56,text:"둥근 부모"},{id:"b",x:108,y:-82,z:22,dy:-56,text:"주름진 부모"},{id:"c",x:-32,y:166,z:0,dy:30,text:"자식은 둥글어요",tone:"sun"}]})},
      {n:"퍼넷 표",k:"직접 해보기",h:"네 칸에 모든 경우를 적어요",
       b:`<p>한쪽 부모의 유전자는 왼쪽에, 다른 쪽은 위쪽에 놓아요. 칸마다 하나씩 만나면 <b>나올 수 있는 자식</b>이 다 나와요.</p>`,
       c:S=>{ const c=cells(G[S.a],G[S.b]), k=c.filter(big).length; return ctl(picks("한쪽 부모","a",G,S.a)+picks("다른 쪽 부모","b",G,S.b))+`<p>${k===4?"모두 둥근 씨예요.":k===0?"모두 주름진 씨예요.":k===3?"둥근 씨와 주름진 씨가 <b>3 : 1</b>이에요. 둥근 부모끼리도 주름진 자식이 나와요.":"둥근 씨와 주름진 씨가 <b>1 : 1</b>이에요."}</p><p>비율은 확률이에요. 씨 네 개에 꼭 이대로 나온다는 뜻은 아니에요.</p>`; },
       scene:S=>{ const c=cells(G[S.a],G[S.b]); return {B:grid(S,[G[S.a],G[S.b]],(k,x,y)=>pea("pe"+k,x,y,80,!big(c[k]),"sun",{z:6,top:c[k],ts:28}))}; }},
      {n:"많이 심기",k:"직접 해보기",h:"많이 심어야 3 : 1이 보여요",legend:"Rr끼리 만나 생긴 씨를 하나씩 무작위로 뽑아 쌓아요.",
       b:`<p>Rr인 부모 둘에게서 씨를 얻어요. 하나하나는 우연이지만, 많이 모으면 <b>3 : 1</b>에 가까워져요.</p>`,
       c:S=>{ const t=S.n[0]+S.n[1]; return ctl(act("sow","20개 얻기")+playBtn("grow","하나씩 얻기",60,1))+`<p>${t?`${t}개 중 주름진 씨가 ${pc(S.n[1]/t)}예요. 계산으로는 25%예요.${t<60?" 아직은 많이 흔들려요.":""}`:"20개로는 얼마나 어긋날까요?"}</p>`; },
       r:`멘델은 둥근 씨 5,474개와 주름진 씨 1,850개를 세었어요. 2.96 : 1이에요.`,
       scene:S=>{ const B=[], put=(k,x0)=>{ const n=S.n[k], show=Math.ceil(n/5), cols=6; B.push({id:"tray"+k,x:x0,y:-110,z:0,w:204,d:236,h:8}); for(let i=0;i<show&&i<90;i++) B.push(pea(`q${k}_${i}`,x0+5+i%cols*33,-105+Math.floor(i/cols)%7*33,30,k,"sun",{z:8+Math.floor(i/42)*13,h:12})); }; put(0,-230); put(1,14); return {B,V:[[-230,-110,50]],L:[{id:"a",x:-128,y:126,z:0,dy:32,text:`둥근 씨 ${S.n[0]}`,tone:"sun"},{id:"b",x:116,y:126,z:0,dy:32,text:`주름진 씨 ${S.n[1]}`},{id:"k",x:10,y:-112,z:8,dy:-50,text:"한 알이 최대 5개",tone:"mute"}]}; }},
      {n:"두 가지 함께",k:"직접 해보기",h:"모양과 색은 따로따로 섞여요",legend:"Y는 노란 씨, y는 초록 씨를 만드는 유전자예요. Y가 우성이에요.",
       b:`<p>모양과 색의 유전자가 <b>따로 나뉘어</b> 전해지면, RrYy 부모가 줄 수 있는 짝은 네 가지예요.</p>`,
       c:S=>{ const n=dih(S).n; return ctl(picks("부모","tw",["RrYy × RrYy","RrYy × rryy"],S.tw))+`<p>${KIND.map((k,i)=>`${k} 씨 <b>${n[i]}</b>칸`).join("<br>")}</p><p>${S.tw?"네 가지가 똑같이 나와요. 1 : 1 : 1 : 1이에요.":"<b>9 : 3 : 3 : 1</b>이에요. 모양만 세면 12 : 4, 곧 3 : 1이에요."}</p>`; },
       r:`같은 염색체에서 가까이 있는 유전자들은 함께 전해지기 쉬워서 이 비율과 달라져요.`,
       scene:S=>{ const {c,m,f}=dih(S), B=[]; m.forEach((g,i)=>B.push({id:"m"+i,x:-190,y:-110+i*66,z:0,w:56,d:56,h:12,top:g,ts:22,tone:"dark"})); f.forEach((g,i)=>B.push({id:"f"+i,x:-120+i*66,y:-180,z:0,w:56,d:56,h:12,top:g,ts:22,tone:"dark"})); c.forEach((q,k)=>B.push(pea("s"+k,-116+k%4*66,-106+Math.floor(k/4)*66,48,q.r,q.y?"acc":"sun",{delay:k*20}))); return {B}; }},
      {n:"우성의 뜻",k:"직접 해보기",h:"우성은 ‘낫다’는 뜻이 아니에요",legend:"백 명을 무작위로 짝지었을 때의 평균 비율이에요. 노란 사람이 우성 모습이에요.",
       b:`<p>우성은 <b>하나만 있어도 겉으로 드러난다</b>는 뜻일 뿐이에요. 좋다거나 흔하다는 뜻이 아니에요. 우성 유전자를 드물게 만들어 보세요.</p>`,
       c:S=>{ const d=1-(1-S.p)**2; return ctl(range("우성 유전자의 비율","p",S.p,.01,.9,.01,pc(S.p),"드물게","흔하게"))+`<p>우성 모습이 100명 중 약 <b>${I(d*100)}명</b>이에요. ${Math.abs(d-.5)<.03?"두 모습이 비슷하게 많아요.":d<.5?"열성 모습이 더 많아요.":"이제 우성 모습이 더 많아요."}</p><p>흔한지 드문지는 유전자가 얼마나 퍼져 있는지에 달렸어요.</p>`; },
       r:`손가락이 여섯 개가 되는 유전자 중에는 우성인 것도 있지만, 그런 사람은 드물어요.`,
       scene:S=>{ const n=I((1-(1-S.p)**2)*100); return {B:Array.from({length:100},(_,i)=>({id:"h"+i,x:-200+i%10*41,y:-200+Math.floor(i/10)*41,z:0,w:30,d:30,h:i<n?36:20,tone:(i<n?"sun":"acc")+" thin",axis:"z",p:circleP(12)}))}; }},
      {n:"혈액형",k:"직접 해보기",h:"A와 B는 함께 드러나요",legend:"칸의 두 글자가 유전자 짝, 색이 혈액형이에요.",
       b:`<p>ABO 혈액형 유전자는 A, B, O 세 종류예요. <b>A와 B는 둘 다 드러나고</b> O는 열성이에요. 그래서 AO는 A형, OO라야 O형이에요.</p>`,
       c:S=>{ const c=bloodG(BT[S.ba],BT[S.bb]).map(blood), k=["A","B","AB","O"].filter(t=>c.includes(t)); return ctl(picks("한쪽 부모","ba",BT,S.ba)+picks("다른 쪽 부모","bb",BT,S.bb))+`<p>${blood(BT[S.ba])}형과 ${blood(BT[S.bb])}형 부모: ${k.map(t=>`<b>${t}형 ${c.filter(x=>x===t).length*25}%</b>`).join(", ")}</p>`; },
       r:`드물게 예외가 있어서 혈액형만으로 가족인지 단정하지 않아요.`,
       scene:S=>{ const c=bloodG(BT[S.ba],BT[S.bb]); return {B:grid(S,[BT[S.ba],BT[S.bb]],(k,x,y)=>({id:"dr"+k,x,y,z:6,w:80,d:80,h:24,top:c[k],ts:28,tone:{A:"acc",B:"sun",AB:"bad",O:""}[blood(c[k])],...ROUND}))}; }}
    ]};
})();

/* ═════════ 2. 자연이 고르는 법 ═════════ */
const L2=(()=>{
  const N=30, CATCH=[.2,.6], first=()=>Array.from({length:N},(_,i)=>({d:[4,15,26].includes(i)?1:0,dead:0})), part=m=>{ const a=m.filter(q=>!q.dead); return a.length?mean(a.map(q=>q.d)):0; };
  const hunt=(m,tree)=>m.map(q=>({...q,dead:Math.random()<CATCH[q.d===tree?0:1]?1:0})), breed=m=>{ const a=m.filter(q=>!q.dead); return a.length?Array.from({length:N},()=>({d:pick(a).d,dead:0})):m.map(q=>({...q,dead:0})); };
  const MW=[[0,12],[6,8],[20,-4],[13,-13],[0,-5],[-13,-13],[-20,-4],[-6,8]];
  const tree=(m,dark)=>[{id:"trunk",x:-165,y:-80,z:0,w:330,d:26,h:244,tone:dark?"dark":""},{id:"root",x:-195,y:-90,z:0,w:390,d:46,h:12,tone:"acc"},...m.map((q,i)=>prism("m"+i,MW.map(([u,v])=>[-130+i%6*52+(i%12>5?8:0)+u*1.05,42+Math.floor(i/6)*44+v*1.05]),{y:-54,t:8,tone:q.dead?"ghost":q.d?"dark":""}))];
  const M=60, germs=()=>Array.from({length:M},(_,i)=>[17,42].includes(i)?1:0), r0=seeded(3), SIZE0=Array.from({length:24},()=>80+gauss(r0)*12), clamp=v=>Math.max(20,Math.min(170,v));
  const start=S=>{ S.pop=S.v1?Array(24).fill(80):SIZE0.slice(); S.gen=0; };
  const giraffe=(id,x,neck,k,tone)=>{ const b=[{id:id+"l1",x:x,y:-12,z:0,w:12*k,d:24*k,h:60*k,tone},{id:id+"l2",x:x+52*k,y:-12,z:0,w:12*k,d:24*k,h:60*k,tone},{id:id+"bd",x:x-4,y:-12,z:60*k,w:74*k,d:24*k,h:34*k,tone}], t=94*k; return [...b,{id:id+"nk",x:x+54*k,y:-12,z:t,w:14*k,d:24*k,h:neck,tone},{id:id+"hd",x:x+54*k,y:-12,z:t+neck,w:38*k,d:24*k,h:17*k,tone}]; };
  return {id:"selection",title:"자연이 고르는 법",sub:"새와 나방, 약과 세균으로 세대를 돌리며 무엇이 바뀌는지 지켜봐요.",legend:"잡힐 확률은 설명을 위해 정한 값이고, 누가 잡힐지는 실제로 무작위예요.",
    init:()=>({step:0,moth:first(),st:0,tree:1,gen:0,hist:[.1],v1:0,v2:0,v3:0,pop:SIZE0.slice(),drug:1,germ:germs(),day:0,kill:0,reach:30}),
    enter:S=>{ S.moth=first(); S.st=0; S.tree=S.step>0?1:0; S.gen=0; S.hist=[.1]; S.v1=S.v2=S.v3=0; start(S); S.drug=1; S.germ=germs(); S.day=0; S.kill=0; S.reach=30; },
    changed:(S,k)=>{ if(k==="tree"){ S.st=0; S.moth=S.moth.map(q=>({...q,dead:0})); } if("v1v2v3".includes(k)) start(S); },
    acts:{next:S=>{ if(S.st===0){ S.moth=hunt(S.moth,S.tree); S.st=1; } else { S.moth=breed(S.moth); S.st=0; S.gen++; } },
      gens:S=>{ if(S.gen>=14) return false; S.moth=breed(hunt(S.moth,S.tree)); S.gen++; S.hist.push(part(S.moth)); }, again:S=>{ S.moth=first(); S.gen=0; S.hist=[.1]; },
      age:S=>{ if(S.gen>=20) return false; const a=S.pop.slice().sort((p,q)=>q-p), live=S.v3?a.map(v=>[Math.random(),v]).sort((p,q)=>p[0]-q[0]).map(q=>q[1]).slice(0,12):a.slice(0,12); S.pop=S.pop.map(()=>clamp(S.v1?80:S.v2?pick(SIZE0):pick(live)+gauss()*5)); S.gen++; }, zero:S=>start(S),
      dose:S=>{ const a=S.germ.filter(r=>Math.random()<(S.drug?(r?.9:.04):.5)); S.kill=S.germ.length-a.length; S.day++; S.germ=a.length?Array.from({length:M},(_,i)=>i<a.length?a[i]:pick(a)):[]; if(!a.length) S.germ=[]; }, clean:S=>{ S.germ=germs(); S.day=0; S.kill=0; }},
    goals:[["변이와 살아남기",1],["환경이 바뀌면 유리한 것도 바뀜",2],["변이·유전·선택의 세 조건",3],["약이 듣지 않는 세균",4],["노력해서 바뀌는 것이 아님",5]],
    hud:S=>{ const s=S.step; if(s===0) return [["어두운 나방","30마리 중 3마리",1]]; if(s<3) return [["세대",S.gen+"번째",0],["어두운 나방",pc(part(S.moth)),1]]; if(s===3) return [["세대",S.gen+"번째",0],["평균 크기",f1(mean(S.pop)),1]]; if(s===4) return [["날",S.day+"일째",0],["약을 견디는 세균",S.germ.length?pc(mean(S.germ)):"세균 없음",1]]; return [["어버이의 목",f1(60+S.reach)+"cm",0],["자식의 목","60cm",1]]; },
    steps:[
      {n:"변이",k:"개념",h:"같은 종도 조금씩 달라요",
       b:`<p>한 나무에 같은 종의 나방이 살아요. 대부분 밝지만 몇 마리는 <b>태어날 때부터</b> 어두워요. 이런 차이를 <b>변이</b>라고 해요.</p><p>새는 눈에 잘 띄는 나방을 먼저 잡아먹어요. 밝은 나무에서는 어두운 나방이 잘 띄어요.</p>`,
       scene:S=>({B:tree(S.moth,0),L:[{id:"a",x:-120,y:-40,z:244,dy:-26,text:"밝은 나무껍질"}]})},
      {n:"한 세대",k:"직접 해보기",h:"잡아먹히고, 남은 나방이 낳아요",
       b:`<p>나무가 그을음으로 <b>어두워졌어요.</b> 잘 띄는 나방은 60%, 숨은 나방은 20%의 확률로 잡혀요. 남은 나방은 자기와 같은 색의 자손을 낳아요.</p>`,
       c:S=>{ const a=S.moth, d=a.filter(q=>q.dead); return ctl(act("next",S.st?"남은 나방이 낳기":"새가 사냥하기"))+`<p>${S.st?`밝은 나방 ${d.filter(q=>!q.d).length}마리, 어두운 나방 ${d.filter(q=>q.d).length}마리가 잡혔어요. 점선이 잡힌 자리예요.`:S.gen?`다음 세대 30마리 중 어두운 나방은 ${I(part(a)*30)}마리예요. 한 마리도 색을 바꾸지 않았어요. 누가 살아남아 낳았는지가 <b>비율</b>을 정해요.`:"먼저 새가 사냥하게 해 보세요."}</p>`; },
       scene:S=>({B:tree(S.moth,S.tree)})},
      {n:"여러 세대",k:"직접 해보기",h:"무엇이 유리한지는 환경이 정해요",legend:"앞의 막대는 세대마다 어두운 나방의 비율이에요. 사냥과 번식은 실제로 무작위예요.",
       b:`<p>세대를 이어 가 보세요. 중간에 나무 색을 바꿔도 돼요. <b>늘 더 나은 색은 없어요.</b></p>`,
       c:S=>{ const p=part(S.moth); return ctl(picks("나무껍질","tree",["밝은 나무","그을린 나무"],S.tree)+gap+playBtn("gens","세대 이어 가기",450)+act("again","처음부터",1))+`<p>${S.gen===0?"세 마리뿐인 어두운 나방은 어떻게 될까요?":p===0?"어두운 나방이 모두 사라졌어요. 우연히 사라지면 저절로 돌아오지 않아요.":p===1?"모두 어두운 나방이 됐어요.":S.tree?"그을린 나무에서는 어두운 나방이 늘기 쉬워요.":"밝은 나무에서는 어두운 나방이 줄기 쉬워요."}</p>`; },
       r:`영국에서는 공장 매연이 줄어 나무가 다시 밝아지자 밝은 후추나방이 다시 늘었어요.`,
       scene:S=>({B:[...tree(S.moth,S.tree),...S.hist.map((p,i)=>({id:"h"+i,x:-224+i*30,y:80,z:0,w:25,d:34,h:3+p*80,tone:"dark",grow:1}))],V:[[-224,114,0],[226,114,0],[226,80,60]],L:[{id:"g",x:150,y:114,z:0,dy:36,text:"어두운 나방 비율",tone:"mute"}]})},
      {n:"세 조건",k:"직접 해보기",h:"셋이 모여야 한쪽으로 바뀌어요",legend:"기둥 하나가 한 마리의 크기예요. 노란 선은 처음 평균이에요.",
       b:`<p><b>변이, 유전, 선택</b>을 하나씩 꺼 보세요.</p>`,
       c:S=>{ const d=mean(S.pop)-mean(S.v1?[80]:SIZE0), on=!S.v1&&!S.v2&&!S.v3; return ctl(picks("변이: 서로 달라요","v1",["있음","없음"],S.v1)+picks("유전: 자식이 닮아요","v2",["있음","없음"],S.v2)+picks("선택: 큰 쪽이 살아남아요","v3",["있음","없음"],S.v3)+playBtn("age","20세대 돌리기",180)+act("zero","처음부터",1))+`<p>${!S.gen?"무엇을 끄면 멈출까요?":on?`평균이 ${f1(Math.abs(d))}만큼 ${d<0?"작아졌어요":"커졌어요"}.`:S.v1?"모두 똑같아서 골라낼 것이 없어요.":S.v2?"살아남아도 자식이 닮지 않아 계속 커지지는 않아요.":"아무나 살아남으니 우연히 흔들릴 뿐이에요."}</p>`; },
       scene:S=>{ const b=S.v1?80:mean(SIZE0); return {B:S.pop.map((v,i)=>({id:"s"+i,x:-228+i*19,y:-30,z:0,w:16,d:40,h:v*1.2,tone:"acc thin",grow:1})),W:[{p:[[-232,14,b*1.2],[232,14,b*1.2]],tone:"sun",over:1}],V:[[-228,-30,204],[228,-30,204]]}; }},
      {n:"항생제 내성",k:"직접 해보기",h:"약이 견디는 세균을 남겨요",legend:"노란 세균은 약을 견뎌요. 살아남을 확률은 설명을 위해 정했어요.",
       b:`<p>세균 60마리 중 둘은 <b>약을 쓰기 전부터</b> 약을 견뎠어요. 약은 세균을 바꾸지 않고, 약에 약한 세균을 훨씬 많이 죽여요.</p>`,
       c:S=>ctl(picks("항생제","drug",["안 쓰기","쓰기"],S.drug)+gap+act("dose","하루 보내기")+act("clean","처음부터",1))+`<p>${!S.day?"하루마다 남은 세균이 다시 60마리로 불어나요.":!S.germ.length?"우연히 모두 사라졌어요!":`${S.kill}마리가 죽고 남은 세균이 불어났어요. ${mean(S.germ)>.5?"이제 이 약은 잘 듣지 않아요.":S.drug?"":"약을 안 쓰면 견디는 세균이 유리하지 않아요."}`}</p>`,
       r:`항생제는 꼭 필요할 때, 정해 준 대로 써요.`,
       scene:S=>({B:[{id:"dish",x:-230,y:-160,z:0,w:460,d:290,h:8,tone:S.drug?"dark":""},...S.germ.map((r,i)=>({id:"b"+i,x:-218+i%10*44,y:-148+Math.floor(i/10)*45,z:8,w:36,d:22,h:16,tone:(r?"sun":"acc")+" thin",axis:"z",p:CAP}))]})},
      {n:"오해",k:"직접 해보기",h:"애쓴다고 유전자가 바뀌지 않아요",legend:"목 길이는 예시예요. 실제 길이는 여러 유전자와 자란 환경이 함께 정해요.",
       b:`<p>어버이가 평생 목을 뻗어 길어졌다고 해 봐요. 그렇게 늘어난 길이는 유전자에 적히지 않아서 <b>자식에게 전해지지 않아요.</b></p>`,
       c:S=>ctl(range("애써서 늘어난 길이","reach",S.reach,0,60,5,f1(S.reach)+"cm","0","60cm"))+`<p>어버이는 ${f1(60+S.reach)}cm가 됐지만 물려주는 유전자는 그대로예요. 같은 환경이라면 자식은 <b>60cm</b>까지 자라요.</p><p>목이 길어지는 진화는 원래 조금 더 긴 쪽이 자손을 더 남길 때 일어나요. 목표를 향해 가는 것도 아니에요.</p>`,
       scene:S=>({B:[...giraffe("p",-190,60+S.reach,1,"sun"),...giraffe("k",60,60,1,""),{id:"dna1",x:-200,y:70,z:0,w:150,d:46,h:10,tone:"dark",top:"유전자",ts:24},{id:"dna2",x:50,y:70,z:0,w:150,d:46,h:10,tone:"dark",top:"같은 유전자",ts:24}],V:[[-100,0,232],[150,0,232]],W:[{p:[[-44,93,4],[44,93,4]],tone:"solid",arrow:1}],L:[{id:"a",x:-120,y:0,z:171+S.reach,dy:-28,text:"어버이",tone:"sun"},{id:"b",x:130,y:0,z:171,dy:-28,text:"다 자란 자식"}]})}
    ]};
})();
const CAP=Array.from({length:20},(_,i)=>{ const a=-Math.PI/2+i%10/9*Math.PI+(i>9?Math.PI:0); return [(i>9?-.2:.2)+Math.cos(a)*.3,Math.sin(a)*.5]; });

/* ═════════ 3. 우연이 바꾸는 유전자 ═════════ */
const L3=(()=>{
  const SIZES=[20,100,1000], LINES=6, GEN=40, M=20, half=n=>Array.from({length:n},(_,i)=>i%2), TONES=["sun","acc","dark","bad",""];
  // 스무 개 중 k개인 집단의 비율이 세대마다 어떻게 퍼지는지 정확히 계산
  const CH=Array.from({length:M+1},(_,k)=>{ let c=1; for(let i=0;i<k;i++) c=c*(M-i)/(i+1); return c; }), NEXT=d=>{ const o=Array(M+1).fill(0); d.forEach((w,j)=>{ const p=j/M; for(let k=0;k<=M;k++) o[k]+=w*CH[k]*p**k*(1-p)**(M-k); }); return o; };
  const DIST=[Array.from({length:M+1},(_,k)=>k===M/2?1:0)]; for(let t=0;t<80;t++) DIST.push(NEXT(DIST[t]));
  const lines0=()=>Array.from({length:LINES},()=>[.5]), POOL=Array.from({length:60},(_,i)=>i<24?0:i<42?1:i<52?2:i<57?3:4), pool0=()=>{ const r=seeded(9); return POOL.map(v=>[r(),v]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]); }, kinds=a=>new Set(a).size, left=S=>kinds(S.ph===1?S.live:S.pool), tiny=x=>x>0&&x<.001?"0.1% 미만":pc(x);
  // 100마리 중 1마리에서 시작해 모두에게 퍼질 확률. 아래 실험과 같은 뽑기를 연립방정식으로 풀어요
  const FIXED={}, fixP=s=>FIXED[s.toFixed(2)]??=(()=>{ const N=100, n=N-1, A=Array.from({length:n},(_,i)=>{ const p=(i+1)/N, q=p*(1+s)/(1+p*s), r=[]; let b=(1-q)**N; for(let k=0;k<=N;k++){ r.push(b); b*=(N-k)/(k+1)*q/(1-q); } return [...r.slice(1,N).map((v,k)=>(k===i?1:0)-v),r[N]]; });
    for(let c=n-1;c>0;c--) for(let i=0;i<c;i++){ const f=A[i][c]/A[c][c]; for(let k=0;k<c;k++) A[i][k]-=f*A[c][k]; A[i][n]-=f*A[c][n]; } return A[0][n]/A[0][0]; })();
  const oneRun=s=>{ let k=1; while(k>0&&k<100){ const p=k/100; k=binom(100,p*(1+s)/(1+p*s)); } return k?1:0; };
  return {id:"drift",title:"우연이 바꾸는 유전자",sub:"유리하지도 불리하지도 않은 유전자가 우연만으로 바뀌는 모습을 돌려 봐요.",legend:MADE,
    init:()=>({step:0,par:half(20),kid:[],gen:0,sz:0,run:lines0(),t:0,pool:pool0(),live:[],left:6,ph:0,p:.6,s:.05,res:[],all:[0,0]}),
    enter:S=>{ S.par=half(20); S.kid=[]; S.gen=0; S.run=lines0(); S.t=0; S.pool=pool0(); S.live=[]; S.ph=0; S.p=.6; S.res=[]; S.all=[0,0]; S.left=6; },
    changed:(S,k)=>{ if(k==="sz") S.run=lines0(); if(k==="s"){ S.res=[]; S.all=[0,0]; } if(k==="left"){ S.ph=0; S.live=[]; S.pool=pool0(); } },
    acts:{draw:S=>{ const p=S.kid.length?S.kid:S.par; if(sum(p)===0||sum(p)===p.length) return; S.par=p; S.kid=p.map(()=>pick(p)); S.gen++; }, reset:S=>{ S.par=half(20); S.kid=[]; S.gen=0; },
      flow:S=>{ if(S.run[0].length>GEN) return false; const n=SIZES[S.sz]; S.run=S.run.map(r=>[...r,binom(n,r.at(-1))/n]); }, again:S=>{ S.run=lines0(); },
      hit:S=>{ if(S.ph===0){ S.live=pool0().map((v,i)=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).slice(0,I(S.left)).map(q=>q[1]); S.ph=1; } else if(S.ph===1){ S.pool=POOL.map(()=>pick(S.live)); S.ph=2; } else { S.pool=pool0(); S.live=[]; S.ph=0; } },
      trial:S=>{ S.res=Array.from({length:40},()=>oneRun(S.s)); S.all=[S.all[0]+sum(S.res),S.all[1]+40]; }},
    goals:[["자손에게 전해지는 것은 뽑기",0],["작은 집단에서 더 크게 흔들림",1],["언젠가 사라지거나 퍼짐",2],["집단이 크게 줄면 생기는 일",3],["아무 일도 없으면 그대로: 하디-바인베르크",4],["좋은 유전자도 사라질 수 있음",5]],
    hud:S=>{ const s=S.step, cur=S.kid.length?S.kid:S.par; if(s===0) return [["세대",S.gen+"번째",0],["노란 유전자",`${sum(cur)} / 20`,1]]; if(s===1) return [["유전자 수",won(SIZES[S.sz])+"개",0],["세대",S.run[0].length-1+"번째",0],["한쪽만 남은 집단",S.run.filter(r=>r.at(-1)===0||r.at(-1)===1).length+" / "+LINES,1]]; if(s===2){ const d=DIST[I(S.t)]; return [["세대",I(S.t)+"번째",0],["한 종류만 남은 집단",tiny(d[0]+d[M]),1]]; }
      if(s===3) return [["남은 종류",`${left(S)} / 5`,1]]; if(s===4) return [["A의 비율",f2(S.p),0],["AA · Aa · aa",[S.p**2,2*S.p*(1-S.p),(1-S.p)**2].map(pc).join(" · "),1]]; return [["퍼질 확률(계산)",pc(fixP(S.s)),0],["해 본 결과",S.all[1]?`${S.all[0]} / ${S.all[1]}`:"–",1]]; },
    steps:[
      {n:"유전자 뽑기",k:"직접 해보기",h:"다음 세대는 뽑기로 정해져요",legend:"뒤쪽이 어버이 세대, 앞쪽이 자식 세대예요. 두 유전자는 똑같이 유리해요.",
       b:`<p>어느 쪽도 유리하지 않은 두 유전자가 10개씩 있어요. 자식은 어버이 가운데서 <b>무작위로</b> 물려받아요. 어떤 유전자는 여러 번, 어떤 유전자는 한 번도 안 뽑혀요.</p>`,
       c:S=>{ const k=sum(S.kid.length?S.kid:S.par); return ctl(act("draw","다음 세대 뽑기")+act("reset","처음부터",1))+`<p>${!S.gen?"선택이 없는데도 비율이 바뀔까요?":k===0||k===20?`${S.gen}세대 만에 ${k?"노란":"초록"} 유전자만 남았어요. 이제 더 바뀌지 않아요.`:k===sum(S.par)?`노란 유전자가 이번에는 우연히 그대로 ${k}개예요.`:`노란 유전자가 ${k}개예요. 좋아서가 아니라 <b>우연히</b> 바뀌었어요.`}</p>`; },
       r:`이런 우연한 변화를 유전적 부동이라고 해요.`,
       scene:S=>{ const put=(a,id,y)=>[{id:id+"t",x:-232,y:y-8,z:0,w:464,d:102,h:6},...a.map((v,i)=>disc(id+i,-224+i%10*45,y+Math.floor(i/10)*44,{z:6,w:38,d:38,tone:v?"sun":"acc"}))]; return {B:[...put(S.par,"a",-110),...(S.kid.length?put(S.kid,"b",60):[{id:"bt",x:-232,y:52,z:0,w:464,d:102,h:6,tone:"ghost"}])],W:[{p:[[0,-12,4],[0,48,4]],tone:"solid",arrow:1}],L:[{id:"p",x:-200,y:-120,z:6,dy:-24,text:"어버이"},{id:"k",x:-200,y:154,z:0,dy:30,text:"자식",tone:"sun"}]}; }},
      {n:"집단의 크기",k:"직접 해보기",h:"작은 집단일수록 크게 흔들려요",legend:"선 하나가 집단 하나예요. 비스듬한 회색 선 셋이 아래부터 25%, 50%, 75%예요.",
       b:`<p>똑같이 반반에서 출발한 집단 여섯을 40세대 동안 지켜봐요. 유전자 수를 바꿔 비교해 보세요.</p>`,
       c:S=>{ const e=S.run.filter(r=>r.at(-1)===0||r.at(-1)===1).length, g=S.run[0].length-1; return ctl(picks("집단의 유전자 수","sz",SIZES.map(won),S.sz)+gap+playBtn("flow","세대 이어 가기",90)+act("again","처음부터",1))+`<p>${!g?"어느 크기에서 선이 가장 많이 흩어질까요?":g<GEN?"이어지고 있어요.":e?`${e}개 집단에서 한 종류만 남았어요. 다른 유전자는 영영 사라졌어요.`:"여섯 집단 모두 두 유전자가 남아 있어요."}</p>`; },
       scene:S=>({B:[{id:"bd",x:-225,y:-40,z:0,w:450,d:14,h:220}],W:[...[60,110,160].map(z=>({p:[[-215,-25,z],[215,-25,z]],tone:"mute",over:1})),...S.run.map((r,k)=>({p:(r.length>1?r:[r[0],r[0]]).map((v,i)=>[-215+i*430/GEN,-25,10+v*200]),tone:["acc","sun","solid","bad","acc","sun"][k],over:1}))],L:[{id:"a",x:150,y:-20,z:0,dy:34,text:"세대 →",tone:"mute"},{id:"b",x:-225,y:-26,z:220,dy:-22,text:"모두 노랑",tone:"sun"},{id:"c",x:-225,y:-26,z:0,dy:34,text:"모두 초록"}]})},
      {n:"끝은 둘 중 하나",k:"직접 해보기",h:"오래 두면 한 종류만 남아요",legend:"유전자 20개인 집단이 아주 많을 때의 비율을 정확히 계산했어요. 가로는 노란 유전자 수예요.",
       b:`<p>집단을 아주 많이 모아 두고 세대를 넘겨 보세요. 가운데 있던 막대가 퍼지다가 <b>양 끝에 쌓여요.</b> 끝에 닿으면 돌아오지 못해요.</p>`,
       c:S=>{ const t=I(S.t), d=DIST[t], k=d[0]+d[M]; return ctl(range("지난 세대","t",S.t,0,80,1,t+"세대","0","80"))+`<p>한 종류만 남은 집단은 ${tiny(k)}예요. 노란 쪽과 초록 쪽이 <b>똑같이</b> 절반씩이에요.</p>`; },
       scene:S=>{ const d=DIST[I(S.t)], m=Math.max(.12,...d); return {B:d.map((v,k)=>({id:"d"+k,x:-231+k*22,y:-30,z:0,w:19,d:56,h:3+v/m*150,tone:k===0?"acc":k===M?"sun":"dark",grow:1})),V:[[0,0,160]],L:[{id:"a",x:-222,y:26,z:0,dy:34,text:"모두 초록"},{id:"b",x:219,y:26,z:0,dy:34,text:"모두 노랑",tone:"sun"}]}; }},
      {n:"병목",k:"직접 해보기",h:"몇 마리만 남으면 다양함도 줄어요",legend:"색 하나가 유전자 한 종류예요. 살아남는 차례는 실제로 무작위예요.",
       b:`<p>큰 재난으로 몇 마리만 살아남았어요. 누가 남을지는 우연이에요. 다시 60마리로 늘어도 <b>잃은 종류는 돌아오지 않아요.</b></p>`,
       c:S=>ctl(range("살아남는 수","left",S.left,2,30,1,I(S.left)+"마리","2","30")+act("hit",["재난이 닥치기","다시 불어나기","처음으로"][S.ph]))+`<p>${S.ph===0?"처음에는 다섯 종류가 있어요.":`${5-left(S)?`<b>${5-left(S)}종류</b>가 사라졌어요.`:"운 좋게 다섯 종류가 모두 남았어요."}${S.ph===2?" 수는 되돌아와도 사라진 종류는 돌아오지 않아요.":""}`}</p>`,
       r:`북방코끼리물범은 사냥으로 100마리도 안 되게 줄었다가 크게 늘었지만, 유전자는 지금도 서로 아주 비슷해요.`,
       scene:S=>{ const a=S.ph===1?S.live:S.pool; return {B:[{id:"land",x:-232,y:-150,z:0,w:464,d:282,h:6},...a.map((v,i)=>disc("z"+i,-222+i%10*45,-140+Math.floor(i/10)*45,{z:6,w:36,d:36,h:20,tone:TONES[v]}))]}; }},
      {n:"하디-바인베르크",k:"직접 해보기",h:"아무 힘도 없으면 그대로예요",legend:"네모의 넓이가 비율이에요. A의 비율을 p라고 해요.",
       b:`<p>집단이 아주 크고, 무작위로 짝짓고, 선택도 돌연변이도 이주도 없다면 어떻게 될까요? 짝은 <b>p², 2p(1−p), (1−p)²</b>로 나뉘어요.</p>`,
       c:S=>{ const p=S.p, q=1-p; return ctl(range("A의 비율 p","p",S.p,.05,.95,.05,f2(p),"0.05","0.95"))+`<p>다음 세대의 A 비율<br>= ${+(p*p).toFixed(4)} + ${+(2*p*q).toFixed(4)} ÷ 2 = <b>${f2(p*p+p*q)}</b></p><p>처음과 똑같아요. 그래서 실제 비율이 이 계산과 다르면 <b>무언가 작용하고 있다</b>는 단서가 돼요.</p>`; },
       scene:S=>{ const p=S.p, q=1-p, L=300, x=-150, y=-150, a=p*L, b=q*L, v=[["AA",0,0,a,a,p*p,"sun"],["Aa",a,0,b,a,p*q,"acc"],["aA",0,a,a,b,p*q,"acc"],["aa",a,a,b,b,q*q,""]]; return {B:v.map(([n,u,w,ww,dd,s,tone])=>({id:n,x:x+u,y:y+w,z:0,w:ww,d:dd,h:24,tone,top:ww>92&&dd>40?`${n==="aA"?"Aa":n} ${I(s*100)}%`:"",ts:20})),L:[{id:"p",x:x+a/2,y:150,z:0,dy:34,text:`A ${f2(p)}`,tone:"sun"},{id:"q",x:150,y:y+a/2,z:0,dy:34,text:`A ${f2(p)}`,tone:"sun"}]}; }},
      {n:"운 나쁜 유전자",k:"직접 해보기",h:"좋은 유전자도 자주 사라져요",legend:"유전자를 하나씩만 가진 100마리로 단순하게 계산했어요. 칸 하나가 실험 한 번이에요.",
       b:`<p>자손을 조금 더 남기게 하는 유전자가 <b>한 마리</b>에게 생겼어요. 이 유전자는 모두에게 퍼질까요? 끝까지 돌려 봐요.</p>`,
       c:S=>ctl(range("자손을 더 남기는 정도","s",S.s,0,.2,.01,"+"+pc(S.s),"0%","20%")+act("trial","40번 실험하기"))+`<p>${S.res.length?`40번 중 <b>${sum(S.res)}번</b>만 모두에게 퍼졌어요. 나머지는 퍼지기 전에 우연히 사라졌어요.`:`계산으로는 ${pc(fixP(S.s))}만 퍼져요.`}</p><p>진화는 목표를 향해 가지 않아요. 선택과 우연이 함께 만들어요.</p>`,
       scene:S=>({B:Array.from({length:40},(_,i)=>({id:"e"+i,x:-228+i%8*58,y:-140+Math.floor(i/8)*58,z:0,w:48,d:48,h:S.res[i]?44:12,tone:S.res[i]?"sun":S.res.length?"ghost":"acc",delay:i*8})),V:[[-228,-140,44]],L:S.res.length?[{id:"k",x:-20,y:152,z:0,dy:34,text:"노랑: 모두에게 퍼짐",tone:"sun"}]:[]})}
    ]};
})();

/* ═════════ 4. 새로운 종이 생기면 ═════════ */
const L4=(()=>{
  const LOCI=12, strip=()=>Array(LOCI).fill(0), r1=seeded(8), BIRD0=Array.from({length:30},()=>9.5+gauss(r1)*.9), FOOD=[["작고 무른 씨",7],["크고 단단한 씨",12.5]], ISL=[["작은 씨 섬",6.5,12],["중간 씨 섬",9.5,20],["큰 씨 섬",13,30]], lim=v=>Math.max(5,Math.min(15,v));
  const diffs=S=>S.ga.filter((v,i)=>v!==S.gb[i]).length, over=S=>1-within(S.gapd/2/6);
  // 옆에서 본 새 머리. beak는 부리의 두께(mm)
  const bird=(id,x,y,z,beak,k=1,tone="acc")=>{ const c=z+44*k, X=x+44*k, b=beak*3.4*k; return [{id:id+"h",x,y,z:c-40*k,w:80*k,d:40*k,h:80*k,tone,...COIN},{id:id+"e",x:x+14*k,y:y+40*k,z:c+8*k,w:13*k,d:4,h:13*k,tone:"dark thin",...COIN},prism(id+"b",[[x+6*k,c+b*.55],[x+6*k,c-b*.45],[X-110*k,c-b*.4]],{y:y+8*k,t:24*k,tone:"sun"})]; };
  const horse=(id,x,ear,tone,k=1)=>[...[0,52].map((u,i)=>({id:id+"l"+i,x:x+u*k,y:-12,z:0,w:11*k,d:24*k,h:40*k,tone})),{id:id+"b",x:x-2,y:-12,z:40*k,w:68*k,d:24*k,h:32*k,tone},{id:id+"n",x:x+52*k,y:-12,z:72*k,w:16*k,d:24*k,h:26*k,tone},{id:id+"h",x:x+52*k,y:-12,z:98*k,w:42*k,d:24*k,h:18*k,tone},{id:id+"e",x:x+54*k,y:-6,z:116*k,w:7*k,d:10*k,h:ear*k,tone}];
  return {id:"species",title:"새로운 종이 생기면",sub:"한 무리가 둘로 나뉘어 서로 다른 종이 되기까지를 따라가요.",legend:MADE,
    init:()=>({step:0,mt:1,ga:strip(),gb:strip(),yr:0,v:0,gapd:6,food:1,birds:BIRD0.slice(),gen:0,t:0}), enter:S=>{ S.ga=strip(); S.gb=strip(); S.yr=0; S.v=0; S.mt=1; S.gapd=6; S.birds=BIRD0.slice(); S.gen=0; S.t=S.step===5?40:0; }, changed:(S,k)=>{ if(k==="mt"){ S.ga=strip(); S.gb=strip(); S.yr=0; } },
    acts:{time:S=>{ if(S.yr>=40) return false; S.yr++; for(const g of ["ga","gb"]) if(Math.random()<.22){ const i=Math.floor(Math.random()*LOCI), v=++S.v; S[g]=S[g].map((q,j)=>j===i?v:q); if(!S.mt){ const o=g==="ga"?"gb":"ga"; S[o]=S[o].map((q,j)=>j===i?v:q); } } }, zero:S=>{ S.ga=strip(); S.gb=strip(); S.yr=0; },
      live:S=>{ if(S.gen>=40) return false; const t=FOOD[S.food][1], a=S.birds.filter(b=>Math.random()<.9*Math.exp(-(((b-t)/2.6)**2)/2)+.08); S.birds=(a.length?S.birds.map(()=>lim(pick(a)+gauss()*.45)):S.birds); S.gen++; }, back:S=>{ S.birds=BIRD0.slice(); S.gen=0; }},
    goals:[["종을 나누는 기준",0],["길이 막히면 따로 바뀌는 두 집단",1],["다시 만나도 섞이지 않는 까닭",2],["먹이가 부리를 고르는 과정",3],["한 조상에서 여러 종으로",4]],
    hud:S=>{ const s=S.step; if(s===0) return [["말","염색체 64개",0],["당나귀","염색체 62개",0],["노새","염색체 63개",1]]; if(s===1) return [["지난 시간",S.yr*5+"만 년",0],["다른 유전자",`${diffs(S)} / ${LOCI}`,1]]; if(s===2) return [["꽃 피는 때의 차이",f1(S.gapd)+"일",0],["겹치는 정도",pc(over(S)),1]]; if(s===3) return [["세대",S.gen+"번째",0],["평균 부리 두께",f1(mean(S.birds))+"mm",1]]; return [["지난 세대",I(S.t)+"번째",0],["부리 두께",ISL.map(q=>f1(q[1]+(9.5-q[1])*.93**S.t)).join(" · "),1]]; },
    steps:[
      {n:"종이란",k:"개념",h:"자손을 함께 이어 가면 한 종이에요",
       b:`<p>생물학에서는 흔히 자연에서 <b>서로 짝지어 자손을 이어 가고, 다른 무리와는 거의 섞이지 않는 무리</b>를 한 종으로 봐요.</p><p>말과 당나귀 사이에서는 노새가 태어나요. 하지만 노새는 거의 새끼를 낳지 못해요. 그래서 말과 당나귀는 다른 종이에요.</p>`,
       r:`세균처럼 짝짓기를 하지 않는 생물이나 화석에는 다른 기준을 써요. 종의 경계가 흐린 생물도 많아요.`,
       scene:()=>({B:[...horse("a",-215,12,"acc"),...horse("b",-70,30,"",.86),...horse("c",110,22,"sun",.95)],W:[{p:[[40,40,4],[96,40,4]],tone:"solid",arrow:1}],V:[[200,0,150]],L:[{id:"a",x:-180,y:12,z:0,dy:34,text:"말"},{id:"b",x:-40,y:12,z:0,dy:34,text:"당나귀"},{id:"c",x:145,y:12,z:0,dy:34,text:"노새",tone:"sun"}]})},
      {n:"산맥이 솟으면",k:"직접 해보기",h:"오갈 수 없으면 따로 바뀌어요",legend:"앞의 두 줄이 두 집단의 유전자 12개예요. 색칠된 칸은 두 집단이 서로 다른 곳이에요.",
       b:`<p>한 무리 사이에 산맥이 솟았어요. 유전자의 변화는 양쪽에서 따로 생겨요. <b>오갈 수 있으면</b> 서로 섞이지만, 막히면 차이가 쌓여요.</p>`,
       c:S=>ctl(picks("산맥","mt",["없음","있음"],S.mt)+gap+playBtn("time","세월 보내기",150)+act("zero","처음부터",1))+`<p>${!S.yr?"산맥이 있을 때와 없을 때를 비교해 보세요.":S.mt?diffs(S)?`${S.yr*5}만 년 동안 ${diffs(S)}곳이 서로 달라졌어요. 오래 막혀 있을수록 차이가 쌓이기 쉬워요.`:"아직 서로 다른 곳이 없어요. 더 기다려 보세요.":"양쪽이 계속 섞여서 새로 생긴 변화도 함께 퍼져요. 차이가 쌓이지 않아요."}</p>`,
       scene:S=>{ const d=S.ga.map((v,i)=>v!==S.gb[i]), n=diffs(S), B=[{id:"land",x:-236,y:-170,z:0,w:472,d:130,h:10,tone:"acc"}]; if(S.mt) B.push(prism("mt",[[-56,10],[56,10],[22,96],[0,124],[-20,90]],{y:-168,t:126,tone:"dark"}));
         for(let s=0;s<2;s++) for(let i=0;i<8;i++) B.push(disc(`c${s}_${i}`,(s?86:-222)+i%4*36,-146+Math.floor(i/4)*48,{z:10,w:28,d:28,h:22,tone:n>3?(s?"sun":""):""})); [S.ga,S.gb].forEach((g,s)=>g.forEach((v,i)=>B.push({id:`g${s}_${i}`,x:-160+i*33,y:20+s*64,z:0,w:29,d:46,h:d[i]?24:10,tone:d[i]?(s?"sun":"dark"):""})));
         return {B,V:[[0,-168,126]],L:[{id:"a",x:-196,y:43,z:8,dy:10,text:"왼쪽"},{id:"b",x:-196,y:107,z:8,dy:20,text:"오른쪽",tone:"sun"}]}; }},
      {n:"다시 만나도",k:"직접 해보기",h:"때가 어긋나면 섞이지 못해요",legend:"두 무리 모두 꽃 피는 날의 표준편차를 6일로 정하고 겹친 넓이를 계산했어요.",
       b:`<p>산맥이 낮아져 다시 만났어요. 그사이 꽃 피는 때가 달라졌다면 꽃가루를 주고받기 어려워요. 이렇게 자손이 섞이지 않는 상태를 <b>생식 격리</b>라고 해요.</p>`,
       c:S=>ctl(range("꽃 피는 때의 차이","gapd",S.gapd,0,30,1,f1(S.gapd)+"일","같은 때","30일"))+`<p>${over(S)>.6?"아직 많이 겹쳐서 다시 한 무리로 섞일 수 있어요.":over(S)>.1?"겹치는 때가 줄어 섞이는 일이 드물어져요.":"거의 겹치지 않아요. 같은 곳에 살아도 <b>섞일 기회가 아주 드물어요.</b>"}</p>`,
       r:`짝을 부르는 노래나 색이 달라지거나, 짝지어도 새끼가 자라지 못해서 나뉘기도 해요.`,
       scene:S=>{ const B=[], g=S.gapd, f=(x,m)=>Math.exp(-(((x-m)/6)**2)/2); for(let i=0;i<26;i++){ const x=-32.5+i*2.6+1.3, a=f(x,-g/2), b=f(x,g/2); B.push({id:"a"+i,x:-231+i*18,y:-70,z:0,w:15,d:40,h:3+a*130,tone:"acc thin",grow:1},{id:"b"+i,x:-231+i*18,y:40,z:0,w:15,d:40,h:3+b*130,tone:"sun thin",grow:1}); }
         return {B,V:[[0,-70,150]],L:[{id:"a",x:-190,y:-30,z:30,dy:-70,text:"왼쪽 무리"},{id:"b",x:170,y:80,z:0,dy:34,text:"오른쪽 무리",tone:"sun"}]}; }},
      {n:"섬의 새 부리",k:"직접 해보기",h:"먹이가 부리를 골라요",legend:"앞의 막대는 새 30마리의 부리 두께예요. 왼쪽이 얇은 부리, 오른쪽이 두꺼운 부리예요.",
       b:`<p>섬에 사는 새 30마리의 부리는 원래 조금씩 달라요. 먹이에 맞는 부리를 가진 새가 더 많이 살아남아 <b>비슷한 부리의 새끼</b>를 남겨요.</p>`,
       c:S=>{ const m=mean(S.birds); return ctl(picks("섬의 먹이","food",FOOD.map(f=>f[0]),S.food)+gap+playBtn("live","세대 이어 가기",160)+act("back","처음부터",1))+`<p>${!S.gen?"씨의 크기를 바꿔 가며 지켜보세요.":Math.abs(m-9.5)<.5?"아직 처음과 비슷해요.":m>9.5?"평균 부리가 두꺼워졌어요. 부리를 키우려고 애쓴 새는 없어요.":"평균 부리가 얇아졌어요. 얇은 쪽이 ‘덜 진화한’ 것이 아니에요."}</p>`; },
       r:`갈라파고스의 1977년 가뭄 뒤, 다음 세대 땅핀치의 부리가 실제로 두꺼워졌어요.`,
       scene:S=>{ const H=Array(20).fill(0); S.birds.forEach(b=>H[Math.min(19,Math.floor((b-5)*2))]++); const m=mean(S.birds), s=S.food?34:14, B=[...bird("k",20,-150,0,m,1.5),...[0,1,2].map(i=>disc("sd"+i,-200+i*44,-120+(S.food?0:10),{w:s,d:s,h:s*.6,tone:"dark"}))]; H.forEach((n,i)=>B.push({id:"h"+i,x:-230+i*23,y:70,z:0,w:19,d:40,h:3+n*9,tone:"acc thin",grow:1}));
         return {B,V:[[40,-150,140],[-200,-100,0]],L:[{id:"m",x:-230+(m-5)*46,y:110,z:0,dy:32,text:`평균 ${f1(m)}mm`,tone:"sun"}]}; }},
      {n:"여러 섬으로",k:"직접 해보기",h:"한 조상이 여러 모습으로 갈라져요",legend:"섬마다 유리한 두께로 조금씩 다가간다고 보고 계산했어요.",
       b:`<p>같은 새가 먹이가 다른 세 섬에 퍼졌어요. 섬마다 다른 부리가 유리하니 <b>서로 다른 쪽으로</b> 바뀌어요.</p>`,
       c:S=>ctl(range("지난 세대","t",S.t,0,80,1,I(S.t)+"세대","0","80"))+`<p>${S.t<8?"아직은 거의 같은 새예요.":S.t<35?"조금씩 달라지고 있어요.":"부리만 봐도 어느 섬의 새인지 알 수 있어요."} 어느 부리가 가장 앞선 것은 아니에요. <b>저마다 사는 곳에 맞을 뿐</b>이에요.</p>`,
       r:`갈라파고스의 핀치는 한 조상에서 갈라져 나온 열 몇 종이에요. 크기뿐 아니라 먹는 방법도 달라요.`,
       scene:S=>({B:ISL.flatMap(([n,g,s],i)=>{ const x=-215+i*160; return [{id:"is"+i,x:x-14,y:-70,z:0,w:130,d:130,h:14,tone:"acc",...ROUND},...bird("b"+i,x+26,-40,14,g+(9.5-g)*.93**S.t,.85,""),...[0,1].map(j=>disc(`s${i}_${j}`,x+20+j*34,26,{z:14,w:s*.8,d:s*.8,h:s*.5,tone:"dark"}))]; }),V:[[0,0,110]],L:ISL.map(([n],i)=>({id:"l"+i,x:-165+i*160,y:60,z:0,dy:36,text:n,tone:"mute"}))})}
    ]};
})();

/* ═════════ 5. 생명의 나무 그리기 ═════════ */
const L5=(()=>{
  const NM=["가","나","다","라"], DNA=["ATGCCTAGGATCTA","ATGCCTAGCATCTA","ATGACTAGCATCGA","TTGACAAGCTTGGA"], PAIRS=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]], dist=(i,j)=>[...DNA[i]].filter((c,k)=>c!==DNA[j][k]).length;
  // 가까운 무리부터 묶기: 무리 사이의 거리는 평균 거리
  const JOIN=(()=>{ let g=[0,1,2,3].map(i=>({k:NM[i],m:[i],h:0})); const out=[]; while(g.length>1){ let b=null; g.forEach((p,i)=>g.slice(i+1).forEach(q=>{ const d=mean(p.m.flatMap(a=>q.m.map(c=>dist(a,c)))); if(!b||d<b.d) b={p,q,d}; })); const n={k:b.p.k+b.q.k,l:b.p,r:b.q,m:[...b.p.m,...b.q.m],h:b.d/2,d:b.d}; out.push(n); g=[...g.filter(x=>x!==b.p&&x!==b.q),n]; } return out; })();
  const APE=["사람","침팬지","고릴라","오랑우탄"], leaf=k=>({k,h:0}), T1={k:"t1",l:leaf("사람"),r:leaf("침팬지"),h:6.5}, T2={k:"t2",l:T1,r:leaf("고릴라"),h:9}, T3={k:"t3",l:T2,r:leaf("오랑우탄"),h:14}, AP=[[0,1,T1],[0,2,T2],[1,2,T2],[0,3,T3]], AGE={t1:"약 600만~700만 년 전",t2:"약 800만~1,000만 년 전",t3:"약 1,200만~1,600만 년 전"};
  const ISO=[["뼈나 나무","탄소-14",5730],["화산재","칼륨-40",1.25e9]], years=v=>v>=1e8?f1(v/1e8)+"억 년":v>=1e4?f1(v/1e4)+"만 년":won(v)+"년";
  const events=r=>{ const a=[]; let t=0; while(t<20){ t+=-Math.log(1-r())/2; if(t<20) a.push(t); } return a; }, r2=seeded(14), EV0=[events(r2),events(r2)], cnt=(S,k)=>S.ev[k].filter(t=>t<=S.t).length;
  // 나무 그리기. flip에 든 마디는 왼쪽과 오른쪽을 바꿔요
  function tree(roots,{flip=[],unit=40,sp=118,hot=[],y=-84}={}){
    const B=[], at={}, order=[], walk=n=>{ if(!n.l){ order.push(n.k); return; } const [a,b]=flip.includes(n.k)?[n.r,n.l]:[n.l,n.r]; walk(a); walk(b); }; roots.forEach(walk);
    const X=k=>(order.indexOf(k)-(order.length-1)/2)*sp, go=n=>{ if(!n.l) return X(n.k); const a=go(n.l), b=go(n.r), z=20+n.h*unit, t=q=>q.l?20+q.h*unit:0; [[n.l,a],[n.r,b]].forEach(([q,x])=>B.push({id:`v${n.k}_${q.k}`,x:x-5,y,z:t(q),w:10,d:10,h:z-t(q),tone:hot.includes(q.k)?"sun":"dark"})); B.push({id:"b"+n.k,x:Math.min(a,b)-5,y,z,w:Math.abs(b-a)+10,d:10,h:10,tone:hot.includes(n.l.k)||hot.includes(n.r.k)?"sun":"dark"}); at[n.k]=[(a+b)/2,z]; return (a+b)/2; }; roots.forEach(go);
    return {B,at,order,X};
  }
  const leaves=(order,X,o)=>order.map(k=>({id:"lf"+k,x:X(k)-40,y:-64,z:0,w:80,d:58,h:20,top:k,ts:k.length>2?19:24,...o?.(k)}));
  const path=(n,k)=>{ if(!n.l) return n.k===k?[k]:null; const p=path(n.l,k)||path(n.r,k); return p&&[...p,n.k]; };
  return {id:"tree",title:"생명의 나무 그리기",sub:"DNA 글자의 차이를 세어 친척 관계를 그리고, 갈라진 때를 어림해요.",legend:"가, 나, 다, 라는 설명을 위해 만든 상상의 동물이에요. 차이는 실제로 세었어요.",
    init:()=>({step:0,q:0,k:0,fl:[0,0,0],ap:0,iso:1,hl:1,t:10,ev:EV0}), enter:S=>{ S.k=0; S.fl=[0,0,0]; S.hl=1; S.t=10; S.ev=EV0; }, changed:(S,k)=>{ if(k==="iso") S.hl=Math.min(S.hl,S.iso?3:6); },
    acts:{join:S=>{ S.k=S.k>=3?0:S.k+1; }, f0:S=>{ S.fl=[1-S.fl[0],S.fl[1],S.fl[2]]; }, f1:S=>{ S.fl=[S.fl[0],1-S.fl[1],S.fl[2]]; }, f2:S=>{ S.fl=[S.fl[0],S.fl[1],1-S.fl[2]]; }, roll:S=>{ S.ev=[events(Math.random),events(Math.random)]; }},
    goals:[["DNA 글자 차이 세기",0],["가까운 순서로 묶기",1],["나무를 바르게 읽기",2],["공통 조상의 뜻",3],["화석의 나이 재기",4],["차이로 시간 어림하기",5]],
    hud:S=>{ const s=S.step; if(s===0){ const [a,b]=PAIRS[S.q]; return [["비교",`${NM[a]} · ${NM[b]}`,0],["다른 글자",dist(a,b)+"개",1]]; } if(s===1) return [["묶은 횟수",S.k+" / 3",0],["방금 묶은 거리",S.k?f1(JOIN[S.k-1].d):"–",1]]; if(s===2) return [["늘어선 순서",tree([JOIN[2]],{flip:JOIN.filter((_,i)=>S.fl[i]).map(n=>n.k)}).order.join(" "),1],["친척 관계","그대로",0]]; if(s===3) return [["공통 조상",AGE[AP[S.ap][2].k],1]];
      if(s===4) return [["남은 양",pc(.5**S.hl),0],["나이",years(ISO[S.iso][2]*S.hl),1]]; const d=cnt(S,0)+cnt(S,1); return [["쌓인 차이",d+"개",0],["어림한 시간",won(d/4*100)+"만 년",1]]; },
    steps:[
      {n:"글자 세기",k:"직접 해보기",h:"다른 글자를 하나씩 세요",
       b:`<p>DNA는 A, T, G, C 네 글자로 적혀 있어요. 네 동물의 <b>같은 자리</b> 열네 글자를 나란히 놓았어요. 두 동물을 골라 다른 곳을 세어 보세요.</p>`,
       c:S=>{ const [a,b]=PAIRS[S.q]; return ctl(picks("비교할 두 동물","q",PAIRS.map(([a,b])=>`${NM[a]}·${NM[b]}`),S.q))+`<p>14글자 중 <b>${dist(a,b)}글자</b>가 달라요. ${dist(a,b)<3?"아주 가까운 사이예요.":dist(a,b)>6?"꽤 먼 사이예요.":"중간쯤 되는 사이예요."}</p><p>갈라진 지 오래될수록 바뀐 글자가 많이 쌓여요.</p>`; },
       r:`실제로는 수천 글자 이상을 비교하고, 같은 자리가 두 번 바뀐 것도 따져요.`,
       scene:S=>{ const [a,b]=PAIRS[S.q]; return {B:DNA.flatMap((s,r)=>{ const on=r===a||r===b; return [{id:"n"+r,x:-250,y:-130+r*68,z:0,w:40,d:44,h:14,top:NM[r],ts:24,tone:on?"dark":""},...[...s].map((c,i)=>({id:`d${r}_${i}`,x:-200+i*32,y:-130+r*68,z:0,w:28,d:44,h:10,top:c,ts:20,tone:on?(DNA[a][i]!==DNA[b][i]?"sun":"acc"):""}))]; })}; }},
      {n:"묶어 가기",k:"직접 해보기",h:"가까운 것부터 묶으면 나무가 돼요",legend:"기둥이 길수록 차이가 커요. DNA가 어느 가지에서나 비슷한 빠르기로 바뀐다고 보고 평균 차이로 묶었어요.",
       b:`<p>차이가 가장 작은 둘을 먼저 묶어요. 묶은 무리를 하나로 보고 다시 가장 가까운 것을 찾아요. 되풀이하면 <b>계통수</b>가 나와요.</p>`,
       c:S=>ctl(act("join",S.k>=3?"처음부터":"가장 가까운 둘 묶기"))+table(["차이",...NM],NM.map((n,i)=>[`<b>${n}</b>`,...NM.map((_,j)=>i===j?"–":dist(i,j))]))+`<p>${S.k?`${JOIN[S.k-1].l.k}와 ${JOIN[S.k-1].r.k}를 ${f1(JOIN[S.k-1].d)} 차이로 묶었어요.${S.k===3?" 나무가 완성됐어요.":""}`:"표에서 가장 작은 수를 찾아보세요."}</p>`.replace(/([가나다라]+)와 ([가나다라]+)를/,"‘$1’ 무리와 ‘$2’ 무리를"),
       scene:S=>{ const done=JOIN.slice(0,S.k), used=new Set(done.flatMap(n=>[n.l.k,n.r.k])), full=tree([JOIN[2]]), ks=done.map(n=>n.k), B=full.B.filter(b=>ks.some(k=>b.id==="b"+k||b.id.startsWith("v"+k+"_"))); return {B:[...B,...leaves(full.order,full.X,k=>({tone:S.k&&JOIN[S.k-1].k.includes(k)?"sun":""}))],V:[[0,-40,20+JOIN[2].h*40+14]],L:S.k?[{id:"j",x:full.at[JOIN[S.k-1].k][0],y:-78,z:full.at[JOIN[S.k-1].k][1],dy:-32,text:`차이 ${f1(JOIN[S.k-1].d)}`,tone:"sun"}]:[]}; }},
      {n:"가지 돌리기",k:"직접 해보기",h:"옆에 있다고 가까운 게 아니에요",legend:"그림이 비스듬하니 높이는 블록에서 갈림점까지 기둥의 길이로 재요.",
       b:`<p>갈림점에서 두 가지를 돌려도 <b>같은 나무</b>예요. 가까운지는 옆자리가 아니라, 가지를 따라 올라가 <b>처음 만나는 점의 높이</b>로 읽어요. 낮을수록 가까워요.</p>`,
       c:S=>ctl(["아래","가운데","맨 위"].map((t,i)=>act("f"+i,t+" 갈림점 돌리기",i?1:0)).join(""))+`<p>나무에는 ‘가장 앞선 끝’이 없어요. 네 동물 모두 <b>똑같이 오늘까지</b> 이어져 온 가지의 끝이에요.</p>`,
       scene:S=>{ const t=tree([JOIN[2]],{flip:JOIN.filter((_,i)=>S.fl[i]).map(n=>n.k)}); return {B:[...t.B,...leaves(t.order,t.X,k=>({tone:k==="가"?"sun":k==="나"?"acc":""}))],V:[[0,-40,200]],L:[{id:"a",x:t.at[JOIN[0].k][0],y:-78,z:t.at[JOIN[0].k][1],dy:-42,text:"가·나의 조상",tone:"sun"}]}; }},
      {n:"공통 조상",k:"직접 해보기",h:"침팬지는 우리의 조상이 아니에요",legend:"갈라진 때는 화석과 DNA로 어림한 값이고, 연구마다 조금씩 달라요.",
       b:`<p>사람은 침팬지에서 나온 게 아니에요. 둘은 <b>지금은 없는 공통 조상</b>에서 갈라진 친척이에요. 두 동물을 골라 거슬러 올라가 보세요.</p>`,
       c:S=>{ const [a,b,n]=AP[S.ap]; return ctl(picks("두 동물","ap",AP.map(([a,b])=>`${APE[a]}·${APE[b]}`),S.ap))+`<p>${APE[a]}와 ${APE[b]}의 공통 조상은 <b>${AGE[n.k]}</b>에 살았어요.</p><p>두 동물 모두 그때부터 <b>똑같은 시간</b> 동안 진화해 왔어요. 어느 쪽도 더 앞서지 않았어요.</p>`.replace("사람와","사람과"); },
       scene:S=>{ const [a,b,n]=AP[S.ap], up=k=>path(T3,k).slice(0,path(T3,k).indexOf(n.k)), hot=[...up(APE[a]),...up(APE[b])], t=tree([T3],{unit:13,hot}), [x,z]=t.at[n.k]; return {B:[...t.B,...leaves(t.order,t.X,k=>({tone:k===APE[a]||k===APE[b]?"sun":""})),{id:"anc",x:x-15,y:-72,z:z-10,w:30,d:14,h:30,tone:"bad",...COIN}],V:[[0,-40,230]],L:[{id:"a",x,y:-64,z:z+20,dy:-24,text:"공통 조상",tone:"bad"}]}; }},
      {n:"화석의 나이",k:"직접 해보기",h:"줄어든 만큼이 시계예요",legend:"앞의 64칸이 처음 양이에요. 색 칸은 남은 양을 가장 가까운 칸 수로 나타내요.",
       b:`<p>탄소-14 같은 <b>방사성 동위원소</b>는 정해진 시간마다 절반으로 줄어요. 처음의 몇 퍼센트가 남았는지 알면 나이가 나와요.</p>`,
       c:S=>{ const [w,n,h]=ISO[S.iso]; return ctl(picks("무엇을 잴까요?","iso",ISO.map(q=>`${q[0]} (${q[1]})`),S.iso)+range("절반으로 준 횟수","hl",S.hl,0,S.iso?3:6,.25,f2(S.hl).replace(/\.?0+$/,"")+"번","0번",S.iso?"3번":"6번"))+`<p>절반이 되는 데 ${years(h)} 걸려요. ${S.hl?`${pc(.5**S.hl)}만 남았으니 <b>약 ${years(h*S.hl)}</b> 됐어요.`:"아직 하나도 줄지 않았으니 갓 시작된 거예요."}</p><p>${S.iso?"칼륨이 줄며 생긴 아르곤도 함께 재요. 위아래 화산재의 나이를 알면 그 사이 화석의 나이를 좁힐 수 있어요.":"탄소-14는 약 5만 년보다 오래되면 너무 적게 남아 재기 어려워요."}</p>`; },
       scene:S=>{ const n=I(64*.5**S.hl), F=circleP(18), sp=[...Array(3)].map((_,i)=>({id:"am"+i,x:20+i*7,y:-38+i*4,z:60+i*7,w:44-i*14,d:6,h:44-i*14,tone:i%2?"dark thin":"sun thin",axis:"y",p:F})); const lay=[["",30],["dark",12],["acc",70],["dark",12],["",30]]; let z=0; const B=lay.map(([tone,h],i)=>{ const b={id:"ly"+i,x:-130,y:-150,z,w:260,d:112,h,tone}; z+=h; return b; });
         for(let i=0;i<64;i++) B.push({id:"at"+i,x:-224+i%16*28,y:40+Math.floor(i/16)*28,z:0,w:23,d:23,h:i<n?18:5,tone:i<n?"sun thin":"thin"}); return {B:[...B,...sp],L:[{id:"f",x:42,y:-30,z:82,dy:0,text:"화석",tone:"sun"},{id:"v",x:-118,y:-38,z:118,dy:0,text:"화산재"}].map((l,i)=>i?l:{...l,x:104,z:82})}; }},
      {n:"분자시계",k:"직접 해보기",h:"차이가 쌓인 양으로 시간을 어림해요",legend:"가지마다 평균 50만 년에 한 번씩 무작위로 바뀐다고 정했어요. 블록 하나가 바뀐 글자 하나예요.",
       b:`<p>글자가 비슷한 빠르기로 바뀐다면 <b>쌓인 차이가 시계</b>가 돼요. 두 가지에 함께 쌓이니 100만 년에 평균 4개씩 벌어져요.</p>`,
       c:S=>{ const d=cnt(S,0)+cnt(S,1), g=d/4; return ctl(range("실제로 갈라진 때","t",S.t,1,20,1,won(S.t*100)+"만 년 전","100만","2,000만")+act("roll","다시 일어나게 하기"))+`<p>차이 ${d}개 ÷ 4 = 약 <b>${won(g*100)}만 년</b>으로 어림돼요. 실제와 ${won(Math.abs(g-S.t)*100)}만 년 차이예요.</p><p>우연히 일어나는 일이라 어긋나기 쉬워요. 그래서 화석으로 맞춰 봐요.</p>`; },
       scene:S=>{ const L=S.t/20*400, B=[]; [0,1].forEach(k=>{ const y=-90+k*150; B.push({id:"br"+k,x:-210,y,z:0,w:L,d:44,h:8,tone:k?"sun":"acc"}); S.ev[k].forEach((t,i)=>{ if(t<=S.t) B.push({id:`e${k}_${i}`,x:-210+Math.min(L-8,t/20*400),y:y+6+(i%3)*11,z:8,w:7,d:9,h:20,tone:"dark thin"}); }); });
         return {B,W:[{p:[[-236,7,4],[-236,-68,4],[-212,-68,4]],tone:"solid"},{p:[[-236,7,4],[-236,82,4],[-212,82,4]],tone:"solid"}],V:[[190,-90,30],[190,104,0]],L:[{id:"o",x:-236,y:7,z:4,dy:0,text:"공통 조상"},{id:"a",x:-210+L,y:-68,z:8,dy:-36,text:`${cnt(S,0)}개 바뀜`},{id:"b",x:-210+L,y:104,z:0,dy:34,text:`${cnt(S,1)}개 바뀜`,tone:"sun"}]}; }}
    ]};
})();

startApp("evo",[L1,L2,L3,L4,L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();
