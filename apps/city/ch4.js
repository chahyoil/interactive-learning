"use strict";
/* ═════════ 4장 도시를 설계하기 ═════════ */
// 새 부품 세 개: 지붕 있는 집, 쓰임새별 건물(가게·학교·공장·병원), 나무
ART.city4House=(w,d,h,o)=>{ const hb=h*.52, r=MAT[o.dim?"navy":(o.m||"bad")], wl=o.dim?MAT.steel:MAT.white;
  return cube(0,0,0,w,d,hb,wl)+pg([[0,0,hb],[w,0,hb],[w,d/2,h],[0,d/2,h]],r[1])+pg([[0,d,hb],[w,d,hb],[w,d/2,h],[0,d/2,h]],r[0])+pg([[w,0,hb],[w,d,hb],[w,d/2,h]],wl[2])
    +onF(w*.14,0,w*.22,hb*.62,d,"#8a5a2b")+onF(w*.52,hb*.3,w*.3,hb*.34,d,"#9fd0f5")+onR(d*.3,hb*.3,d*.34,hb*.34,w,"#9fd0f5"); };
SIZE.city4House=[34,34,44];
ART.city4Shop=(w,d,h,o)=>{ const k=o.kind||"shop";
  if(k==="factory"){ const hb=h*.5; return cube(0,0,0,w,d,hb,MAT.steel)+cube(w*.12,d*.14,hb,w*.6,d*.3,h*.1,MAT.white)+cube(w*.12,d*.56,hb,w*.6,d*.3,h*.1,MAT.white)+onF(w*.1,hb*.15,w*.34,hb*.4,d,"#6b7c93")+onF(w*.56,hb*.15,w*.34,hb*.4,d,"#6b7c93")+cyl(w*.82,d*.2,hb,w*.08,h*.5,MAT.bad)+disc(w*.82,d*.2,h+4,w*.14,"rgba(150,160,170,.55)",NOL); }
  if(k==="school"){ const hb=h*.68; return cube(0,0,0,w,d,hb,MAT.sun)+cube(w*.36,d*.36,hb,w*.28,d*.28,h*.32,MAT.white)+onF(w*.08,hb*.2,w*.22,hb*.4,d,"#9fd0f5")+onF(w*.7,hb*.2,w*.22,hb*.4,d,"#9fd0f5")+ico("clock","F",w*.5,d*.64,hb+h*.16,w*.2,"#35445f",2.4); }
  if(k==="clinic") return cube(0,0,0,w,d,h*.75,MAT.white)+onF(w*.42,h*.2,w*.16,h*.4,d,"#e5483c")+onF(w*.3,h*.3,w*.4,h*.2,d,"#e5483c")+onT(w*.1,d*.1,w*.8,d*.8,h*.75,"rgba(120,190,240,.35)");
  return cube(0,0,0,w,d,h*.8,MAT.card)+cube(w*.04,d,h*.46,w*.92,7,h*.12,MAT.bad)+onF(w*.1,h*.08,w*.8,h*.32,d,"#bfe3ff")+onT(w*.1,d*.1,w*.8,d*.8,h*.8,"rgba(255,255,255,.3)"); };
SIZE.city4Shop=[36,36,34];
ART.city4Tree=(w,d,h,o)=>{ const x=w/2, y=d/2, g=o.m?MAT[o.m]:MAT.green;
  return cyl(x,y,0,Math.max(2,w*.07),h*.42,MAT.card)+cyl(x,y,h*.26,w*.46,h*.3,g)+cyl(x,y,h*.5,w*.36,h*.3,g)+cyl(x,y,h*.72,w*.22,h*.26,g); };
SIZE.city4Tree=[28,28,46];

const [ZONING,DENSITY,WALKABLE,HEATISLAND,GREEN]=(()=>{
/* ───────── 격자 땅 도우미 ───────── */
const f1=v=>(Math.round(v*10)/10).toLocaleString("ko-KR"), R=Math.round;
const rc=(i,n)=>[Math.floor(i/n),i%n];
const man=(a,b,n)=>{ const [r,c]=rc(a,n), [s,d]=rc(b,n); return Math.abs(r-s)+Math.abs(c-d); };
const eud=(a,b,n)=>{ const [r,c]=rc(a,n), [s,d]=rc(b,n); return Math.hypot(r-s,c-d); };
const xy=(i,n,cell)=>[(i%n-(n-1)/2)*cell,(Math.floor(i/n)-(n-1)/2)*cell];
const blk=(id,x,y,z,w,d,h,tone="",e={})=>({id,x,y,z,w,d,h,tone,...e});
const pill=(id,x,y,z,text,o={})=>({id,x,y,z,dy:-22,text,...o});
// 땅 쓰임새 번호
const NM=["빈 땅","집","아파트","가게","학교","공장","공원","물","길","병원"];
const BASE=[32,35,35,36,34,38,30,29,38,35];                 // 한여름 오후의 어림 기온
const tcol=t=>t<31?"acc":t<33?"green":t<35?"sun":t<37?"card":"bad";
const padM=c=>c===6?"green":c===7?"acc":c===8?"navy":"pad";
const thing=(c,i,x,y,hh)=>{ const o="o"+i; switch(c){
  case 1: return part("city4House",o,x,y,{z:4,w:26,d:26,h:hh||34});
  case 2: return part("tower",o,x,y,{z:4,w:26,d:26,h:hh||68,m:"white"});
  case 3: return part("city4Shop",o,x,y,{z:4,w:30,d:30,h:hh||28,kind:"shop"});
  case 4: return part("city4Shop",o,x,y,{z:4,w:32,d:32,h:hh||34,kind:"school"});
  case 5: return part("city4Shop",o,x,y,{z:4,w:32,d:32,h:hh||40,kind:"factory"});
  case 6: return part("city4Tree",o,x,y,{z:4,w:26,d:26,h:hh||42});
  case 9: return part("city4Shop",o,x,y,{z:4,w:30,d:30,h:hh||36,kind:"clinic"});
  default: return null; } };
// 격자 한 판: g는 칸마다 쓰임새 번호. tint(i,c)는 바닥 색, hit는 눌렀을 때 바꿀 값 이름
const field=(g,n,cell,{tint,hit,objs=true,hh}={})=>g.flatMap((c,i)=>{ const [x,y]=xy(i,n,cell), h=hit?{hit:[hit,i]}:{}, p=part("pad","g"+i,x,y,{w:cell-4,d:cell-4,h:4,m:(tint&&tint(i,c))||padM(c),...h}), t=objs?thing(c,i,x,y,hh&&hh(i,c)):null; return t?[p,{...t,...h}]:[p]; });
// 가장 멀리 떨어지게 k곳 고르기
const spread=(k,n,start)=>{ const out=[start]; while(out.length<k){ let best=-1, bi=0; for(let i=0;i<n*n;i++){ if(out.includes(i)) continue; const m=Math.min(...out.map(j=>man(i,j,n))); if(m>best){ best=m; bi=i; } } out.push(bi); } return out; };
// 칸마다 기온: 자기 칸 0.6 + 네 이웃 평균 0.4. wind면 바람이 건물에 막히는 만큼 더워져요 (왼쪽에서 오른쪽으로 부는 바람)
const WF=[1,.75,.75,.75,.9,.75,.9,1,1,.75];
const windAt=(g,n)=>{ const v=[]; for(let r=0;r<n;r++){ let s=1; for(let c=0;c<n;c++){ v[r*n+c]=s; s*=WF[g[r*n+c]]; } } return v; };
const smooth=(t,n)=>t.map((v,i)=>{ const [r,c]=rc(i,n), nb=[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([a,b])=>a>=0&&b>=0&&a<n&&b<n).map(([a,b])=>t[a*n+b]); return .6*v+.4*mean(nb); });
const tmap=(g,n,wind)=>{ const s=smooth(g.map(c=>BASE[c]),n), wv=wind?windAt(g,n):null; return wv?s.map((v,i)=>v+4*(1-wv[i])):s; };

/* ───────── 지하철 노선: 단계 3개 더하기 ───────── */
{ const M=KEEP["metro"];
  const VM=80/3.6, AC=1, DW=30, WS=1.2, SPS=[.5,1,1.5,2,3], HW=[3,6,10];
  // 역 사이를 달리는 시간: 가속과 감속을 1m/s²로, 최고 80km/h
  const ride=d=>{ const m=d*1000, full=VM*VM/AC; return m>=full?(m-full)/VM+2*VM/AC:2*Math.sqrt(m/AC); };
  const spd=d=>d*1000/(ride(d)+DW), door=d=>(2*d*1000/4/WS+10000/spd(d))/60;
  const bestK=SPS.reduce((b,d,i)=>door(d)<door(SPS[b])?i:b,0);
  const E=[7,25], NN=6, near=(sts)=>seq(36,i=>i).filter(i=>sts.some(s=>man(i,s,NN)<=2));
  M.changed=(S,k)=>{ if(k==="ns") S.on=1; };
  more(M,{init:{sp:1,wd:140,hw:1,ns:22,on:0},goals:[["역 간격과 평균 속도",0],["환승 길 걷는 시간",1],["새 노선이 바꾸는 동네",2]],steps:[
    {n:"역 간격",k:"직접 해보기",h:"역이 가까우면 좋기만 할까요?",legend:"최고 80km/h, 가속·감속 1m/s², 역에서 30초 서고 걷는 속도 1.2m/s로 계산했어요.",
     b:`<p>역이 가까우면 걸어갈 길이 짧아요. 하지만 열차가 자주 서서 느려져요. 멀면 반대예요.</p>`,
     c:S=>{ const d=SPS[S.sp]; return ctl(range("역 간격","sp",S.sp,0,4,1,d+"km","0.5km","3km"))+`<p>멈추는 시간까지 넣으면 평균 속도는 <b>${f1(spd(d)*3.6)}km/h</b>예요. 집에서 10km를 가는 데 걷는 시간까지 <b>${f1(door(d))}분</b>이에요. ${S.sp===bestK?"이 간격이 가장 빨라요.":"더 빠른 간격이 있어요."}</p>`; },
     r:`실제 지하철도 역 간격이 1km 안팎인 곳이 많아요. 급행은 일부 역을 건너뛰어 평균 속도를 높여요.`,
     hud:S=>{ const d=SPS[S.sp]; return [["역 간격",d+"km",0],["평균 속도",f1(spd(d)*3.6)+"km/h",1],["10km 가는 시간",f1(door(d))+"분",1]]; },
     scene:S=>{ const d=SPS[S.sp], n=Math.floor(3/d+1e-9)+1, B=[blk("rail",-180,-7,0,360,14,3,"dark")];
       for(let k=0;k<n;k++) B.push(blk("st"+k,-165+k*d*110-9,-9,3,18,18,12,"sun",CYL));
       B.push(blk("tr",-165+d*55-17,-8,3,34,16,16,"acc"));
       const ch=chart(SPS.map(door),{x:-120,y:-120,sp:60,w:36,d:44,unit:3.4,id:"tm",lag:30,tone:i=>i===S.sp?"sun":i===bestK?"green":"acc"}), sel=ch[S.sp];
       const L=[above(sel,`${d}km · ${f1(door(d))}분`,{tone:"sun"}),{id:"gap",x:-165+d*55,y:0,z:0,dy:34,text:`역 간격 ${d}km`}];
       if(S.sp!==bestK) L.push(under(ch[bestK],"가장 빨라요",{tone:"ok"}));
       return {B:[...B,...ch],L,V:[[0,100,0]]}; }},
    {n:"환승 걷기",k:"직접 해보기",h:"갈아타는 데 드는 시간",legend:"걷는 속도 1.2m/s, 기다리는 시간은 간격의 절반으로 계산했어요.",
     b:`<p>환승에는 걷는 시간과 기다리는 시간이 함께 들어요. 승강장 사이가 멀면 걷는 시간이 커져요.</p>`,
     c:S=>{ const w=S.wd/WS/60, t=HW[S.hw]/2; return ctl(range("환승 통로 길이","wd",S.wd,20,400,20,S.wd+"m","가까움","멂")+picks("갈아탈 열차 간격","hw",HW.map(v=>v+"분"),S.hw))+`<p>걷기 ${S.wd}m ÷ 1.2m/s = <b>${f1(w)}분</b>, 기다리기 평균 ${t}분. 합쳐서 <b>${f1(w+t)}분</b>이에요.</p>`; },
     r:`짐이 있거나 걸음이 느리면 더 걸려요. 그래서 같은 승강장에서 갈아타게 짠 역을 좋게 봐요.`,
     hud:S=>{ const w=S.wd/WS/60, t=HW[S.hw]/2; return [["걷기",f1(w)+"분",1],["기다리기",t+"분",0],["환승 한 번",f1(w+t)+"분",1]]; },
     scene:S=>{ const w=S.wd/WS/60, t=HW[S.hw]/2, L=40+S.wd*.6, ex=-190+L;
       const B=[blk("pa",-250,-30,0,60,60,6,"acc"),blk("pass",-190,-8,0,L,16,2,"sun"),blk("pb",ex,-30,0,60,60,6,"sun"),part("person","me",-215,0,{z:6,w:20,d:20,h:34}),
         part("bar","bw",-120,100,{w:50,d:40,h:Math.max(4,w*20),m:"sun",grow:1}),part("bar","bt",40,100,{w:50,d:40,h:Math.max(4,t*20),m:"acc",grow:1})];
       return {B,L:[pill("la",-220,0,6,"파랑 노선",{dy:-40}),pill("lb",ex+30,0,6,"노랑 노선",{dy:-40}),under(B[4],`걷기 ${f1(w)}분`,{tone:"sun"}),under(B[5],`기다리기 ${t}분`)],W:[{p:[[-195,0,6],[ex+5,0,6]],tone:"sun",arrow:1,flow:go2(1.6)}],V:[[-60,160,0]]}; }},
    {n:"새 노선",k:"직접 해보기",h:"새 역이 생기면 어떤 동네가 바뀔까요?",legend:"한 칸은 250m, 역에서 2칸(500m, 걸어서 약 7분) 안을 역 가까운 동네로 봤어요.",
     b:`<p>노선이 새로 생기면 역 가까운 동네가 바뀌어요. 걸어서 7분(2칸) 안이면 역세권이에요. 새 역 자리를 눌러 보세요.</p>`,
     c:S=>{ const a=near(E).length, b=S.on?near([...E,S.ns]).length:a, g=b-a; return ctl(picks("새 노선","on",["없음","있음"],S.on))+`<p>${S.on?`역 가까운 칸이 <b>${a}칸</b>에서 <b>${b}칸</b>이 됐어요.`:`역 가까운 칸은 <b>${a}칸</b>이에요.`} ${!S.on?"새 역 자리를 눌러 보세요.":g>=8?"역이 없던 동네에 놓아서 많이 늘었어요.":g>=1?"기존 역과 겹쳐서 새로 닿는 칸이 적어요.":"전부 이미 닿던 칸이에요."}</p>`; },
     r:`새 역 둘레에는 가게와 집이 모여들고 땅값이 오르는 경우가 많아요. 그래서 노선은 신중하게 정해요.`,
     hud:S=>{ const a=near(E).length, b=S.on?near([...E,S.ns]).length:a; return [["역 가까운 칸",b+" / 36칸",1],["늘어난 칸","+"+(b-a)+"칸",1]]; },
     scene:S=>{ const a=new Set(near(E)), b=new Set(S.on?near([...E,S.ns]):near(E)), g=Array(36).fill(1), B=field(g,NN,52,{hit:"ns",tint:i=>a.has(i)?"acc":b.has(i)?"sun":"pad"}), L=[];
       E.forEach((e,k)=>{ const [x,y]=xy(e,NN,52); B.push(blk("st"+k,x-10,y-10,4,20,20,40,"acc",CYL)); });
       const [ex,ey]=xy(E[0],NN,52); L.push(pill("le",ex,ey,44,"기존 역"));
       if(S.on){ const [x,y]=xy(S.ns,NN,52); B.push(blk("stn",x-10,y-10,4,20,20,40,"sun",{...CYL,hit:["ns",S.ns]})); L.push(pill("ln",x,y,44,"새 역",{tone:"sun"})); }
       return {B,L}; }}
  ]});
}

/* ───────── 땅은 어디에 무엇을 ───────── */
const Z=(()=>{
  const N=6, CELL=52;
  // 구역을 나눈 땅(집 20, 가게 6, 학교 2, 공장 4, 공원 4)과, 같은 것을 마구 섞은 땅
  const ZONED=[1,1,6,6,5,5, 1,1,6,6,5,5, 1,1,1,3,3,3, 1,1,1,3,3,3, 1,1,4,1,1,1, 1,1,4,1,1,1];
  const MIXED=(()=>{ const r=rng(21), a=[...ZONED]; for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; })();
  const homes=g=>seq(36,i=>i).filter(i=>g[i]===1);
  const nearAny=(g,i,codes,d)=>g.some((c,j)=>codes.includes(c)&&man(i,j,N)<=d);
  const good=(g,i)=>nearAny(g,i,[3],2)&&nearAny(g,i,[4],3)&&!nearAny(g,i,[5],2);
  const stat=g=>{ const H=homes(g), shop=H.filter(i=>nearAny(g,i,[3],2)).length, sch=H.filter(i=>nearAny(g,i,[4],3)).length, fac=H.filter(i=>nearAny(g,i,[5],2)).length; return {H:H.length,shop,sch,fac,bad:(H.length-shop)+(H.length-sch)+fac}; };
  const BR=[1,3,4,5,6,8], paint=S=>{ const c=BR[S.br]; S.g[S.cell]=S.g[S.cell]===c?0:c; };
  const cnt=(g,c)=>g.filter(x=>x===c).length;
  const brush=S=>picks("놓을 것","br",BR.map(c=>NM[c]),S.br);
  // 소음: 공장은 10m 밖에서 85dB, 거리가 두 배면 6dB씩 줄어요
  const DIST=[10,20,40,80,160,320], BAR=[["빈 땅",0],["나무 띠",3],["방음벽",10]], db=(d,b)=>85-20*Math.log10(d/10)-b, quiet=b=>DIST.find(d=>db(d,BAR[b][1])<=55);
  // 가게를 한곳에 모으기 / 곳곳에 섞기
  const ORDER=[0,1,6,2,7,12,3,8,13,18], shopsAt=(n,mx)=>mx?spread(n,N,14):ORDER.slice(0,n);
  const walk=(n,mx)=>{ const sh=shopsAt(n,mx), far=seq(36,i=>sh.includes(i)?0:Math.min(...sh.map(s=>man(i,s,N)))), rest=far.filter((v,i)=>!sh.includes(i)); return {sh,d:far,avg:mean(rest)*100,max:Math.max(...rest)*100}; };
  // 도로: 폭, 한 시간에 보내는 차(어림), 건물 한 채가 만드는 피크 차량
  const RT=[["골목",5,300],["동네길",8,900],["큰길",14,2400],["대로",24,4800]], BT=[["단독주택",1],["가게",12],["아파트",30]], util=S=>20*BT[S.bt][1]/RT[S.rt][2];
  const bld=(bt,id,x,y)=>bt===0?part("city4House",id,x,y,{w:34,d:34,h:42}):bt===1?part("city4Shop",id,x,y,{w:46,d:40,h:40,kind:"shop"}):part("tower",id,x,y,{w:46,d:40,h:90,m:"white"});
  // 땅값과 높이: 바닥 1㎡당 값(만원) = 땅값 ÷ 층수 + 짓는 값
  const LP=[["싼 땅",100],["보통 땅",500],["비싼 땅",2000]], cost=(L,f)=>L/f+300*(1+.05*(f-1)), bestF=L=>{ let b=1; for(let f=2;f<=20;f++) if(cost(L,f)<cost(L,b)) b=f; return b; };
  return {id:"zoning",title:"땅은 어디에 무엇을",sub:"집, 가게, 공장, 학교를 어디에 놓을지 칸을 칠하며 정해 봐요.",legend:EX,key:"용도지역 조닝 토지 이용 소음 냄새 혼합 도로 폭 땅값 용적률",
    init:()=>({step:0,mix:0,br:0,g:[...MIXED],cell:0,bar:0,n:4,lay:0,rt:1,bt:0,lp:1,fl:6}),
    enter:S=>{ S.g=S.step===1?Array(36).fill(0):[...MIXED]; },
    changed:(S,k)=>{ if(k==="cell"&&(S.step===1||S.step===2)) paint(S); },
    goals:[["땅을 나누는 까닭",0],["쓰임새 칸 칠하기",1],["가까워야 할 것과 먼 것",2],["소음과 거리",3],["한 동네에 섞기",4],["도로 폭이 정하는 것",5],["땅값과 높이",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const t=stat(S.mix?ZONED:MIXED); return [["공장 가까운 집",t.fac+"곳",1],["집",t.H+"곳",0]]; }
      if(s===1){ const e=cnt(S.g,0); return [["놓은 칸",36-e+"칸",1],["빈 땅",e+"칸",0]]; }
      if(s===2){ const t=stat(S.g); return [["풀어야 할 문제",t.bad+"개",1],["집",t.H+"곳",0]]; }
      if(s===3){ const q=quiet(S.bar); return [["10m 밖",R(db(10,BAR[S.bar][1]))+"dB",0],["조용한 거리",q?q+"m 밖":"320m 넘게",1]]; }
      if(s===4){ const w=walk(S.n,S.lay); return [["가게까지 평균",R(w.avg)+"m",1],["가장 먼 집",w.max+"m",1]]; }
      if(s===5) return [["길 폭",RT[S.rt][1]+"m",0],["붐비는 정도",R(util(S)*100)+"%",1],["길이 차지한 땅",R(RT[S.rt][1]/(RT[S.rt][1]+120)*100)+"%",0]];
      const L=LP[S.lp][1]; return [["땅",LP[S.lp][0],0],["바닥 1㎡ 값",num(cost(L,S.fl))+"만원",1],["가장 싼 층수",bestF(L)+"층",0]]; },
    steps:[
      {n:"나누는 까닭",k:"직접 해보기",h:"왜 땅의 쓰임새를 나눌까요?",legend:"집, 가게, 학교, 공장 수는 두 그림이 같아요. 한 칸은 100m예요.",
       b:`<p>공장 연기, 가게 손님, 학교 아이들은 바라는 게 서로 달라요. 그래서 도시는 땅의 쓰임새를 미리 나눠 둬요.</p>`,
       c:S=>{ const t=stat(S.mix?ZONED:MIXED); return ctl(picks("땅 모습","mix",["마구 섞임","나눈 땅"],S.mix))+`<p>${S.mix?"공장 2칸 안에 사는 집이 <b>0곳</b>이에요. 공장은 한쪽에 모이고 사이에 공원이 있어요.":`공장 2칸(약 200m) 안에 사는 집이 <b>${t.fac}곳</b>이에요. 빨간 칸이에요.`}</p>`; },
       r:`이렇게 땅의 쓰임새를 정해 두는 제도를 용도지역(조닝)이라고 해요. 도시마다 지도로 정해 둬요.`,
       scene:S=>{ const g=S.mix?ZONED:MIXED, hot=new Set(homes(g).filter(i=>nearAny(g,i,[5],2))), f=g.indexOf(5), [x,y]=xy(f,N,CELL);
         return {B:field(g,N,CELL,{tint:(i,c)=>hot.has(i)?"bad":null}),L:[pill("lf",x,y,44,"공장")]}; }},
      {n:"칸 칠하기",k:"직접 해보기",h:"내 손으로 도시 땅을 칠해요",
       b:`<p>집 10칸, 가게 3칸, 학교 1칸, 공장 1칸으로 도시를 채워 봐요. 칸을 누르면 칠해지고, 한 번 더 누르면 지워져요.</p>`,
       c:S=>{ const a=cnt(S.g,1), b=cnt(S.g,3), c=cnt(S.g,4), d=cnt(S.g,5), ok=a>=10&&b>=3&&c>=1&&d>=1; return ctl(brush(S))+`<p>집 ${a}/10 · 가게 ${b}/3 · 학교 ${c}/1 · 공장 ${d}/1. ${ok?"모두 갖췄어요! 어떻게 놓았는지 다음 단계에서 따져 봐요.":"빈 땅은 "+cnt(S.g,0)+"칸 남았어요."}</p>`; },
       r:`한번 정해진 땅은 바꾸기 어려워요. 그래서 처음 계획이 도시의 모습을 오래 정해요.`,
       scene:S=>({B:field(S.g,N,CELL,{hit:"cell"})})},
      {n:"짝 맞추기",k:"직접 해보기",h:"가까워야 할 것, 멀어야 할 것",
       b:`<p>집은 가게와 2칸, 학교와 3칸 안에 있고 공장과는 3칸 이상 떨어지면 좋아요. 빨간 집을 초록으로 바꿔 봐요.</p>`,
       c:S=>{ const t=stat(S.g); return ctl(brush(S))+`<p>가게 가까운 집 ${t.shop}/${t.H}, 학교 가까운 집 ${t.sch}/${t.H}, 공장 가까운 집 ${t.fac}곳. ${t.bad?`풀어야 할 문제가 ${t.bad}개예요.`:"모두 해결했어요!"}</p>`; },
       r:`실제 계획에서도 이런 규칙을 거리로 정해 둬요. 떼어 놓기 어려우면 공원 같은 완충 지대를 사이에 넣어요.`,
       scene:S=>({B:field(S.g,N,CELL,{hit:"cell",tint:(i,c)=>c===1?(good(S.g,i)?"green":"bad"):null})})},
      {n:"소음",k:"직접 해보기",h:"공장 소리는 얼마나 멀리 갈까요?",
       b:`<p>소리는 멀어질수록 작아져요. 거리가 두 배가 되면 약 6dB씩 줄어요. 사이에 막는 것을 두면 더 줄어요.</p>`,
       c:S=>{ const q=quiet(S.bar); return ctl(picks("공장과 집 사이","bar",BAR.map(b=>b[0]),S.bar))+`<p>${q?`55dB 이하로 조용한 가장 가까운 집은 <b>${q}m</b> 자리예요.`:"320m 밖에서도 55dB를 넘어요."}</p>`; },
       r:`냄새는 소리와 달리 바람을 따라 가요. 그래서 공장은 집에서 보아 바람이 불어 나가는 쪽에 두기도 해요.`,
       legend:"공장 소리는 10m에서 85dB, 막는 정도는 나무 띠 3dB, 방음벽 10dB라고 둔 예시예요.",
       scene:S=>{ const b=BAR[S.bar][1], f=part("city4Shop","fac",-300,0,{kind:"factory",w:50,d:50,h:56}), H=DIST.map((d,i)=>part("city4House","h"+i,-170+i*90,0,{w:34,d:34,h:42,m:db(d,b)<=55?"green":"bad"})), B=[f,...H];
         if(S.bar===2) B.push(blk("wall",-238,-60,0,12,120,44,"dark")); if(S.bar===1) [-40,0,40].forEach((y,k)=>B.push(part("city4Tree","bt"+k,-232,y,{w:26,d:26,h:44})));
         return {B,L:[...H.map((h,i)=>above(h,R(db(DIST[i],b))+"dB",{tone:db(DIST[i],b)<=55?"ok":"bad"})),...H.map((h,i)=>under(h,DIST[i]+"m")),under(f,"공장 85dB")],V:[[290,0,0]]}; }},
      {n:"섞어 쓰기",k:"직접 해보기",h:"가게를 곳곳에 두면 어떨까요?",
       b:`<p>가게 수가 같아도 한구석에 모아 두면 먼 집이 생겨요. 곳곳에 섞으면 걷는 거리가 줄어요.</p>`,
       c:S=>{ const w=walk(S.n,S.lay); return ctl(range("가게 수","n",S.n,1,8,1,S.n+"곳","1곳","8곳")+picks("가게 자리","lay",["한곳에 모음","곳곳에 섞음"],S.lay))+`<p>집에서 가장 가까운 가게까지 평균 <b>${R(w.avg)}m</b>, 가장 먼 집은 ${w.max}m(걸어서 ${R(w.max/72)}분)예요.</p>`; },
       r:`섞어도 시끄러운 공장은 따로 둬요. 아래층은 가게, 위층은 집인 건물도 같은 생각이에요.`,
       legend:"한 칸은 100m, 걷는 속도는 1분에 72m로 계산했어요. 초록은 2칸 안, 노랑은 4칸 안이에요.",
       scene:S=>{ const w=walk(S.n,S.lay), g=seq(36,i=>w.sh.includes(i)?3:1); return {B:field(g,N,CELL,{tint:(i,c)=>c===3?null:w.d[i]<=2?"green":w.d[i]<=4?"sun":"bad"})}; }},
      {n:"도로 폭",k:"직접 해보기",h:"길의 폭은 무엇을 정할까요?",
       b:`<p>길이 넓을수록 많은 차가 지나요. 하지만 땅도 더 차지해요. 길가 건물에 맞는 폭을 골라 봐요.</p>`,
       c:S=>{ const u=util(S); return ctl(picks("길","rt",RT.map(r=>r[0]),S.rt)+picks("길가 건물 20채","bt",BT.map(b=>b[0]),S.bt))+`<p>피크 한 시간에 약 ${num(20*BT[S.bt][1])}대가 생기고, 이 길은 ${num(RT[S.rt][2])}대를 보내요. ${u>1?"차가 넘쳐서 막혀요.":u>.7?"붐벼요. 더 넓은 길이 어울려요.":u<.15?"길이 너무 넓어서 땅이 아까워요.":"알맞아요."}</p>`; },
       r:`실제로는 소방차와 쓰레기차가 지나갈 폭, 보도 폭도 함께 따져요. 숫자는 설명용 어림값이에요.`,
       scene:S=>{ const w=RT[S.rt][1], ww=w*3.5, u=util(S), B=[part("pad","road",0,0,{w:520,d:ww,h:3,m:"navy"})];
         for(const [a,sg] of [["a",-1],["b",1]]) [-170,0,170].forEach((x,k)=>B.push(bld(S.bt,a+k,x,sg*(ww/2+30))));
         return {B,L:[pill("lr",-250,0,6,`${RT[S.rt][0]} 폭 ${w}m`,{dy:-30}),pill("lu",250,0,6,`붐비는 정도 ${R(u*100)}%`,{dy:-30,tone:u>1?"bad":u>.7?"sun":"ok"})],W:[{p:[[-250,0,6],[250,0,6]],tone:"road",flow:{n:Math.min(6,Math.max(1,Math.ceil(u*5))),dur:2,tone:u>1?"bad":u>.7?"sun":"green"}}],V:[[0,-100,0],[0,100,0]]}; }},
      {n:"땅값과 높이",k:"직접 해보기",h:"비싼 땅일수록 높이 지을까요?",
       b:`<p>땅값이 비싸면 높이 지어서 여러 층이 땅값을 나눠 내요. 하지만 높이 지을수록 짓는 값도 올라요.</p>`,
       c:S=>{ const L=LP[S.lp][1], c=cost(L,S.fl); return ctl(picks("땅값","lp",LP.map(l=>l[0]),S.lp)+range("층 수","fl",S.fl,1,20,1,S.fl+"층","1층","20층"))+`<p>${S.fl}층이면 바닥 1㎡당 <b>${num(c)}만원</b>이에요. 땅값 몫 ${num(L/S.fl)}만원, 짓는 값 ${num(c-L/S.fl)}만원이에요. 가장 싼 높이는 <b>${bestF(L)}층</b>이에요.</p>`; },
       r:`실제로는 높이 제한, 햇빛 규칙, 엘리베이터 자리도 따져요. 숫자는 설명용이에요.`,
       legend:"땅값과 짓는 값은 설명을 위해 만든 숫자예요. 바닥 1㎡당 만원이에요.",
       scene:S=>{ const L=LP[S.lp][1], v=seq(20,i=>cost(L,i+1)), mx=Math.max(...v), bf=bestF(L), t=part("tower","tw",-250,0,{w:50,d:50,h:S.fl*10+10,m:"white"}), ch=chart(v,{x:-110,y:0,sp:24,w:18,d:40,unit:150/mx,id:"ct",lag:14,tone:i=>i+1===S.fl?"sun":i+1===bf?"green":"acc"});
         const L2=[above(ch[S.fl-1],S.fl===bf?`${S.fl}층 · 가장 싸요`:`${S.fl}층 ${num(v[S.fl-1])}만원`,{tone:"sun"}),under(t,S.fl+"층")]; if(S.fl!==bf) L2.push(under(ch[bf-1],`가장 싼 ${bf}층`,{tone:"ok"}));
         return {B:[t,...ch],L:L2}; }}
    ]};
})();

/* ───────── 얼마나 모여 살까 ───────── */
const D=(()=>{
  const N=6, CELL=52, AR=[.5,1,2,4];
  const TY=[{n:"낮은 집(2층)",far:1,code:1,h:34,on:()=>true},{n:"중간 건물(5층)",far:2,code:2,h:56,on:(r,c)=>(r+c)%2===0},{n:"높은 아파트(15층)",far:3,code:2,h:110,on:(r,c)=>(r+c)%3===0}];
  const tyG=t=>seq(36,i=>{ const [r,c]=rc(i,N); return t.on(r,c)?t.code:6; });
  // 길과 공원 몫: 한 칸은 100m(1ha), 건물 칸에 400명
  const START=seq(36,i=>{ const [r,c]=rc(i,N); return r===2||c===2?8:2; }), BR=[2,8,6], PPC=400;
  const mix=g=>{ const b=g.filter(x=>x===2).length, pk=g.filter(x=>x===6).length, rd=g.filter(x=>x===8).length, ppl=b*PPC; return {b,pk,rd,ppl,dens:ppl/.36,pp:ppl?pk*10000/ppl:0,ok:ppl/.36>=20000&&pk*10000>=5*ppl&&rd>=7}; };
  // 버스: 길이 5km, 폭 0.8km에 사는 사람의 5%가 한 시간에 타요. 버스 한 대 한 시간 10만 원, 요금 1,500원
  const HW=[5,10,20], bus=(dn,h)=>{ const riders=dn*1000*4*.05, cost=60/h*100000, inc=riders*1500; return {riders,cost:cost/1e4,inc:inc/1e4,ratio:inc/cost,minD:cost/300}; };
  // 그림자: 서울의 낮 12시쯤 해의 높이각
  const SEAS=[["겨울(동지)",29],["봄·가을",52],["여름(하지)",76]], shade=(h,e)=>h/Math.tan(e*Math.PI/180);
  const BS=[100,200,400], mpp=(s,d)=>2e6/s/d;
  // 시설: 학교 4곳(600명씩), 역 1곳(한 시간 2,400명), 공원 8만㎡(사람당 5㎡)
  const need=p=>[["학교",p*.10/2400],["지하철역",p*.12/2400],["공원",p/16000]];
  return {id:"density",title:"얼마나 모여 살까",sub:"1㎢에 사는 사람 수가 도시의 모습을 바꿔요.",legend:EX,key:"인구 밀도 용적률 대중교통 일조권 그림자 총밀도 순밀도 시설",
    init:()=>({step:0,pop:20,ar:1,ty:0,g:[...START],cell:0,br:0,dn:6,hw:1,se:0,ht:45,dd:10,bs:1,cd:12}),
    enter:S=>{ S.g=[...START]; },
    changed:(S,k)=>{ if(k==="cell"&&S.step===2){ const c=BR[S.br]; S.g[S.cell]=S.g[S.cell]===c?0:c; } },
    goals:[["인구 밀도 구하기",0],["높이와 남는 땅",1],["길과 공원 몫",2],["대중교통이 서는 밀도",3],["햇빛과 그림자",4],["한 사람 몫의 길",5],["몰릴 때 모자란 것",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["사는 사람",num(S.pop*1000)+"명",0],["넓이",AR[S.ar]+"㎢",0],["인구 밀도",num(S.pop*1000/AR[S.ar])+"명/㎢",1]];
      if(s===1){ const t=TY[S.ty], used=36/t.far; return [["쓰는 땅",used+"칸",1],["남는 땅",36-used+"칸",0],["건물 선 땅의 밀도",num(6000/(used*.005))+"명/㎢",1]]; }
      if(s===2){ const m=mix(S.g); return [["밀도",num(m.dens)+"명/㎢",1],["사람당 공원",f1(m.pp)+"㎡",1],["길",m.rd+"칸",0]]; }
      if(s===3){ const b=bus(S.dn,HW[S.hw]); return [["한 시간 손님",num(b.riders)+"명",0],["수입 ÷ 운행비",f1(b.ratio)+"배",1],["필요한 밀도",num(b.minD)+"명/㎢",1]]; }
      if(s===4){ const L=shade(S.ht,SEAS[S.se][1]); return [["높이각",SEAS[S.se][1]+"°",0],["그림자",f1(L)+"m",1]]; }
      if(s===5){ const m=mpp(BS[S.bs],S.dd*1000); return [["한 사람 몫의 길",f1(m)+"m",1],["1년 돌보는 값",num(m*30000)+"원",1]]; }
      const o=need(S.cd*1000).filter(x=>x[1]>1); return [["사는 사람",num(S.cd*1000)+"명",0],["모자란 시설",o.length+"가지",1]]; },
    steps:[
      {n:"밀도 계산",k:"직접 해보기",h:"1㎢에 몇 명이 살까요?",legend:"사람 한 명 그림은 1,000명이에요. "+EX,
       b:`<p>사람이 얼마나 모여 사는지는 <b>인구 밀도</b>로 말해요. 사람 수를 땅 넓이로 나눈, 1㎢에 사는 사람 수예요.</p>`,
       c:S=>{ const d=S.pop*1000/AR[S.ar]; return ctl(range("사는 사람","pop",S.pop,2,40,2,S.pop+"천 명","2천","4만")+picks("땅 넓이","ar",AR.map(a=>a+"㎢"),S.ar))+`<p>${num(S.pop*1000)}명 ÷ ${AR[S.ar]}㎢ = <b>1㎢에 ${num(d)}명</b>이에요. ${d<5000?"집이 드문 동네예요.":d<20000?"집이 촘촘한 동네예요.":"아주 빽빽한 동네예요."}</p>`; },
       r:`같은 도시 안에서도 동네마다 열 배쯤 차이가 나기도 해요. 도시 전체의 평균만 보면 놓치는 게 많아요.`,
       scene:S=>{ const w=Math.sqrt(AR[S.ar])*130, c=part("crowd","c",0,0,{w,d:w,n:S.pop,h:46}); return {B:[c],L:[above(c,`${num(S.pop*1000)}명`,{tone:"sun"}),under(c,AR[S.ar]+"㎢")]}; }},
      {n:"높이 비교",k:"직접 해보기",h:"같은 사람 수, 다른 높이",legend:"한 칸은 5,000㎡, 한 사람이 쓰는 바닥은 30㎡로 계산했어요.",
       b:`<p>같은 6,000명이 살 집을 지어요. 낮게 지으면 땅을 많이 쓰고, 높게 지으면 땅이 남아요.</p>`,
       c:S=>{ const t=TY[S.ty], u=36/t.far; return ctl(picks("짓는 모습","ty",TY.map(x=>x.n),S.ty))+`<p>땅 넓이 대비 바닥을 다 합친 넓이(용적률)가 ${t.far*100}%예요. 땅은 <b>${u}칸</b>만 쓰고 ${36-u}칸은 공원이 돼요.</p>`; },
       r:`높이 짓는다고 늘 좋은 건 아니에요. 그늘과 바람, 엘리베이터와 공사비도 함께 따져요.`,
       scene:S=>{ const t=TY[S.ty], u=36/t.far; return {B:field(tyG(t),N,CELL,{hh:(i,c)=>c===6?undefined:t.h}),L:[pill("lu",0,0,t.h+30,`땅 ${u}칸 · 공원 ${36-u}칸`,{tone:"sun"})]}; }},
      {n:"길과 공원 몫",k:"직접 해보기",h:"건물만 있는 땅은 없어요",legend:"한 칸은 100m(1ha)이고, 건물 한 칸에 400명이 산다고 둔 예시예요.",
       b:`<p>도시 땅에는 길과 공원도 있어요. 건물, 길, 공원 몫을 칠해서 밀도를 맞춰 봐요.</p>`,
       c:S=>{ const m=mix(S.g); return ctl(picks("칠할 것","br",["건물","길","공원"],S.br))+`<p>밀도 <b>${num(m.dens)}명/㎢</b>, 사람당 공원 ${f1(m.pp)}㎡, 길 ${m.rd}칸이에요. ${m.ok?"목표를 이뤘어요!":"목표: 밀도 2만 명 이상, 공원 5㎡ 이상, 길 7칸 이상."}</p>`; },
       r:`건물 칸만 센 밀도와 길·공원까지 합친 밀도는 달라요. 도시를 말할 때는 길·공원까지 합친 밀도를 주로 써요.`,
       scene:S=>({B:field(S.g,N,CELL,{hit:"cell"})})},
      {n:"버스가 서려면",k:"직접 해보기",h:"사람이 많아야 버스가 자주 와요",legend:"길이 5km, 폭 0.8km, 한 시간에 5%가 탄다고 둔 예시예요. 한 대 한 시간 10만 원, 요금 1,500원.",
       b:`<p>버스는 달릴수록 돈이 들어요. 자주 올수록 손님이 더 많아야 해요.</p>`,
       c:S=>{ const b=bus(S.dn,HW[S.hw]); return ctl(range("인구 밀도","dn",S.dn,1,30,1,S.dn+"천 명/㎢","1천","3만")+picks("버스 간격","hw",HW.map(h=>h+"분"),S.hw))+`<p>한 시간 수입 ${num(b.inc)}만원, 운행비 ${num(b.cost)}만원이에요. ${HW[S.hw]}분 간격이 서려면 밀도 ${num(b.minD)}명/㎢ 이상이에요.</p>`; },
       r:`실제 버스는 세금으로 모자란 돈을 채우기도 해요. 그래도 사람이 적으면 자주 오게 하기 어려워요.`,
       scene:S=>{ const b=bus(S.dn,HW[S.hw]), n=Math.max(1,Math.min(8,Math.ceil(S.dn/4))), hs=seq(n,i=>part("city4House","h"+i,-290+i*40,-50,{w:28,d:28,h:34})), rd=part("pad","rd",-150,10,{w:340,d:34,h:3,m:"navy"}), bu=part("pack","bus",-150,10,{z:3,w:56,d:26,h:24,m:"sun",text:"버스"}),
           bi=part("bar","bi",130,0,{w:50,d:50,h:Math.min(220,Math.max(4,b.inc*.217)),m:b.ratio>=1?"green":"acc",grow:1}), bc=part("bar","bc",210,0,{w:50,d:50,h:Math.min(220,Math.max(4,b.cost*.217)),m:"bad",grow:1});
         return {B:[rd,bu,...hs,bi,bc],L:[above(bi,`수입 ${num(b.inc)}만원`,{tone:b.ratio>=1?"ok":"mute"}),above(bc,`운행비 ${num(b.cost)}만원`,{tone:"bad"})],V:[[-300,-50,0],[230,0,230]]}; }},
      {n:"햇빛과 그림자",k:"직접 해보기",h:"높은 건물의 그림자는 어디까지?",legend:"서울의 낮 12시쯤 해의 높이각이에요. 겨울 29°, 봄·가을 52°, 여름 76°예요.",
       b:`<p>해가 낮을수록 그림자가 길어요. 그림자 길이는 <b>건물 높이 ÷ tan(해의 높이각)</b>으로 구해요.</p>`,
       c:S=>{ const e=SEAS[S.se][1], L=shade(S.ht,e); return ctl(picks("계절","se",SEAS.map(x=>x[0]),S.se)+range("건물 높이","ht",S.ht,15,90,5,S.ht+"m","15m","90m"))+`<p>${S.ht}m ÷ tan ${e}° = <b>${f1(L)}m</b>이에요. 뒤 건물 60m 앞은 ${L>60?"그늘":"햇빛"}, 150m 앞은 ${L>150?"그늘":"햇빛"}이에요.</p>`; },
       r:`겨울 해는 낮아서 그림자가 길어요. 그래서 높은 건물이 뒤 건물의 햇빛을 가리지 않게 사이를 띄우는 규칙(일조권)이 있어요.`,
       scene:S=>{ const L=shade(S.ht,SEAS[S.se][1]), t=part("tower","tw",-135,0,{w:30,d:40,h:S.ht,m:"white"}), sh=part("pad","sh",-120+Math.max(14,L)/2,0,{w:Math.max(14,L),d:40,h:1,m:"off"}),
           h0=part("city4House","h0",-47,0,{w:26,d:26,h:30,dim:L>60}), h1=part("city4House","h1",43,0,{w:26,d:26,h:30,dim:L>150});
         return {B:[sh,t,h0,h1],L:[above(t,S.ht+"m",{tone:"sun"}),under(sh,`그림자 ${f1(L)}m`),above(h0,L>60?"그늘":"햇빛",{tone:L>60?"bad":"ok"}),above(h1,L>150?"그늘":"햇빛",{tone:L>150?"bad":"ok"})],V:[[-150,0,100],[60,0,0]]}; }},
      {n:"길 길이",k:"직접 해보기",h:"한 사람이 돌보는 길은 몇 m?",legend:"길과 그 아래 관·선을 1m 돌보는 데 1년에 3만 원 든다고 둔 예시예요.",
       b:`<p>길, 수도관, 전선은 길이만큼 돈이 들어요. 사는 사람이 적으면 한 사람이 돌보는 길이 길어져요.</p>`,
       c:S=>{ const s=BS[S.bs], m=mpp(s,S.dd*1000); return ctl(range("인구 밀도","dd",S.dd,4,30,2,S.dd+"천 명/㎢","4천","3만")+picks("한 블록 크기","bs",BS.map(v=>v+"m"),S.bs))+`<p>블록이 ${s}m이면 1㎢에 길이 ${num(2e3/s)}km예요. 사람 수로 나누면 한 사람당 <b>${f1(m)}m</b>, 1년에 약 ${num(m*30000)}원이에요.</p>`; },
       r:`길 아래에는 수도관과 전선도 있어요. 사람이 적게 사는 동네일수록 한 사람이 내는 몫이 커져요.`,
       scene:S=>{ const s=BS[S.bs], m=mpp(s,S.dd*1000), len=Math.max(6,m*60), bs=s*.35, pe=part("person","me",-285,-110,{w:22,d:22,h:38}), bar=part("bar","rl",-270+len/2,-110,{w:len,d:14,h:8,m:"sun",grow:1}),
           bg=part("pad","rd",100,70,{w:2*bs+28,d:2*bs+28,h:2,m:"navy"}), bk=seq(4,i=>part("pad","bk"+i,100+(i%2?1:-1)*(bs/2+7),70+(i<2?-1:1)*(bs/2+7),{w:bs,d:bs,h:6,m:"card"}));
         return {B:[pe,bar,bg,...bk],L:[under(pe,"한 사람",{dy:70}),above(bar,`길 ${f1(m)}m`,{tone:"sun"}),under(bk[3],`한 블록 ${s}m`)],V:[[100,70,0],[-290,-110,0]]}; }},
      {n:"너무 몰릴 때",k:"직접 해보기",h:"사람이 늘면 무엇이 먼저 모자랄까요?",legend:"학교 4곳, 역 1곳, 공원 8만㎡ 기준의 예시예요. 100%가 넘으면 모자라요.",
       b:`<p>사람이 많아질수록 학교, 역, 공원이 감당할 몫도 커져요. 같은 1㎢에서 무엇이 먼저 모자랄까요?</p>`,
       c:S=>{ const o=need(S.cd*1000), over=o.filter(x=>x[1]>1).map(x=>x[0]), top=[...o].sort((a,b)=>b[1]-a[1])[0]; return ctl(range("사는 사람","cd",S.cd,5,40,1,S.cd+"천 명","5천","4만"))+`<p>${over.length?`<b>${over.join(", ")}</b>이 모자라요.`:"세 시설이 모두 버텨요."} 가장 빠듯한 건 ${top[0]}(${R(top[1]*100)}%)이에요.</p>`; },
       r:`시설을 늘리면 되지만 땅과 돈이 들어요. 그래서 밀도를 올릴 때는 학교와 역과 공원 계획도 함께 세워요.`,
       scene:S=>{ const o=need(S.cd*1000), X=[-150,0,150], ic=[part("city4Shop","ic0",X[0],-70,{w:44,d:44,h:44,kind:"school"}),part("hub","ic1",X[1],-70,{w:70,d:60,h:36,icon:"loop"}),part("city4Tree","ic2",X[2],-70,{w:34,d:34,h:56})], B=[...ic], L=[];
         o.forEach(([nm,r],k)=>{ const b=part("bar","bb"+k,X[k],70,{w:50,d:50,h:Math.min(200,Math.max(4,r*100)),m:r>1?"bad":"green",grow:1}); B.push(blk("rf"+k,X[k]-32,70-32,0,64,64,100,"ghost thin"),b); L.push(under(b,R(r*100)+"%",{tone:r>1?"bad":"ok"}),under(ic[k],nm)); });
         return {B,L,V:[[0,70,200]]}; }}
    ]};
})();

/* ───────── 15분 거리 동네 ───────── */
const W=(()=>{
  const N=8, CELL=44, HOME=27, TOT=64;
  const SP=[["천천히",.8],["보통",1.2],["빠르게",1.4]];
  // 서비스 하나씩: 가게(3), 학교(4), 병원(9). 15분은 약 4칸(1km)
  const SVC=[3,4,9], cover=sv=>{ const hs=seq(TOT,i=>i).filter(i=>!sv.includes(i)), k=i=>sv.filter(s=>man(i,s,N)<=4).length; return {hs,k,all:hs.filter(i=>k(i)===3).length,none:hs.filter(i=>k(i)===0).length}; };
  const svG=sv=>{ const g=Array(TOT).fill(1); sv.forEach((c,k)=>{ g[c]=SVC[k]; }); return g; };
  // 큰 길을 건너는 곳: 가운데 세로 벽(4번째 줄)에서 열린 줄만 건널 수 있어요
  const T0=30, WALL=i=>i%N===4, walk=op=>{ const d=Array(TOT).fill(Infinity), pr=Array(TOT).fill(-1), q=[26]; d[26]=0; while(q.length){ const i=q.shift(), [r,c]=rc(i,N); for(const [a,b] of [[r-1,c],[r+1,c],[r,c-1],[r,c+1]]){ if(a<0||b<0||a>=N||b>=N) continue; const j=a*N+b; if(WALL(j)&&!op.includes(a)) continue; if(d[j]===Infinity){ d[j]=d[i]+1; pr[j]=i; q.push(j); } } }
    const path=new Set(); for(let j=T0;j>=0&&d[T0]<Infinity;j=pr[j]){ path.add(j); if(j===26) break; } return {d,path}; };
  // 자전거: 한 칸 500m. 가게 10곳
  const MD=[["걷기",1.2],["자전거",4.2],["전동 자전거",5.6]], SH=(()=>{ const r=rng(11), s=new Set(); while(s.size<10){ const i=Math.floor(r()*TOT); if(i!==HOME) s.add(i); } return [...s]; })();
  const reach=(v,mn,cell)=>{ const r=v*mn*60; return {r,set:seq(TOT,i=>i).filter(i=>eud(i,HOME,N)*cell<=r)}; };
  // 언덕: 오르막 경사에 따른 속도 배율(Tobler 식을 평지 기준으로), 날씨 배율
  const WX=[["맑음",1],["비",.9],["빙판길",.7],["폭염",.85]], slope=s=>Math.exp(-3.5*(Math.abs(s/100+.05)-.05));
  // 보도: 쓸 수 있는 폭에서 1m당 1분에 지나는 사람
  const SW=[1,1.5,2,3], lvl=f=>f<=20?"편안해요":f<=40?"보통이에요":f<=60?"붐벼요":"서로 부딪혀요";
  // 내 동네 점수: 집마다 가게·학교·병원·공원이 4칸 안에 몇 가지 닿는지
  const B7=[3,4,9,6], G7=seq(TOT,i=>[0,1,8,9].includes(i)?[3,4,9,6][[0,1,8,9].indexOf(i)]:1);
  const score=g=>{ const hs=seq(TOT,i=>i).filter(i=>g[i]===1||g[i]===2), k=i=>B7.filter(c=>g.some((x,j)=>x===c&&man(i,j,N)<=4)).length, ks=hs.map(k); return {hs,ks,k,sc:hs.length?mean(ks)/4*100:0,all:ks.filter(v=>v===4).length}; };
  return {id:"walkable",title:"15분 거리 동네",sub:"집에서 걸어서 15분 안에 필요한 것이 다 있는 동네를 만들어 봐요.",legend:EX,key:"15분 도시 보행 반경 자전거 언덕 경사 보도 보행로 걸어서 점수",
    init:()=>({step:0,mn:15,sp:1,sv:[0,7,56],br:0,cell:0,op:[7],md:0,sl:0,wx:0,sw:1,pm:40,g:[...G7]}),
    enter:S=>{ if(S.step===1) S.sv=[0,7,56]; if(S.step===2) S.op=[7]; if(S.step===6) S.g=[...G7]; },
    changed:(S,k)=>{ if(k!=="cell") return; if(S.step===1){ if(!S.sv.includes(S.cell)) S.sv[S.br]=S.cell; } else if(S.step===2){ const r=Math.floor(S.cell/N); if(WALL(S.cell)) S.op=S.op.includes(r)?S.op.filter(x=>x!==r):[...S.op,r]; } else if(S.step===6){ const c=B7[S.br]; S.g[S.cell]=S.g[S.cell]===c?1:c; } },
    acts:{reset:S=>{ S.op=[7]; }},
    goals:[["걸어서 닿는 반지름",0],["서비스 놓기",1],["돌아가는 길",2],["자전거로 넓히기",3],["언덕과 날씨",4],["걷기 편한 보도",5],["내 동네 점수",6]],
    hud:S=>{ const s=S.step;
      if(s===0){ const a=reach(SP[S.sp][1],S.mn,250); return [["반지름",num(a.r)+"m",1],["닿는 칸",a.set.length+"칸",0],["넓이",f1(Math.PI*a.r*a.r/1e6)+"㎢",1]]; }
      if(s===1){ const c=cover(S.sv); return [["세 곳 모두 닿는 집",R(c.all/c.hs.length*100)+"%",1],["한 곳도 안 닿는 집",c.none+"곳",0]]; }
      if(s===2){ const w=walk(S.op), n=w.d[T0]; return [["가는 길",n<Infinity?n+"칸":"막힘",1],["걸리는 시간",n<Infinity?f1(n*250/72)+"분":"–",1],["곧장 가면",f1(4*250/72)+"분",0]]; }
      if(s===3){ const a=reach(MD[S.md][1],S.mn,500), n=SH.filter(i=>a.set.includes(i)).length; return [["반지름",num(a.r)+"m",1],["닿는 가게",n+" / 10곳",1],["걷기보다",f1((MD[S.md][1]/1.2)**2)+"배 넓어요",0]]; }
      if(s===4){ const f=slope(S.sl), v=1.2*f*WX[S.wx][1]; return [["걷는 속도",f1(v)+"m/s",1],["15분 반지름",num(v*900)+"m",1],["평지의",R(f*WX[S.wx][1]*100)+"%",0]]; }
      if(s===5){ const e=SW[S.sw]-.5, f=S.pm/e; return [["쓸 수 있는 폭",f1(e)+"m",0],["1m당 지나는 사람",R(f)+"명/분",1],["상태",lvl(f),1]]; }
      const t=score(S.g); return [["내 동네 점수",R(t.sc)+"점",1],["모두 닿는 집",t.hs.length?R(t.all/t.hs.length*100)+"%":"–",1],["집",t.hs.length+"곳",0]]; },
    steps:[
      {n:"반지름",k:"직접 해보기",h:"걸어서 닿는 땅은 어디까지?",legend:"한 칸은 250m. 걷는 속도는 천천히 0.8, 보통 1.2, 빠르게 1.4m/s로 둔 예시예요.",
       b:`<p>걸어서 닿는 거리는 <b>속도 × 시간</b>이에요. 닿는 땅은 집을 중심으로 한 동그라미 안이에요.</p>`,
       c:S=>{ const v=SP[S.sp][1], a=reach(v,S.mn,250); return ctl(range("걷는 시간","mn",S.mn,5,20,5,S.mn+"분","5분","20분")+picks("걷는 속도","sp",SP.map(x=>x[0]),S.sp))+`<p>${v}m/s × ${S.mn*60}초 = <b>${num(a.r)}m</b>이에요. 동그라미 넓이는 약 ${f1(Math.PI*a.r*a.r/1e6)}㎢예요.</p>`; },
       r:`아이와 노인은 더 느려요. 그래서 도시는 느린 사람이 걷는 속도를 기준으로 거리를 생각해요.`,
       scene:S=>{ const a=new Set(reach(SP[S.sp][1],S.mn,250).set), [x,y]=xy(HOME,N,CELL), me=part("person","me",x,y,{z:4,w:20,d:20,h:36,m:"sun"}); return {B:[...field(Array(TOT).fill(0),N,CELL,{tint:i=>a.has(i)?"acc":null}),me],L:[above(me,"집",{tone:"sun"})]}; }},
      {n:"서비스 놓기",k:"직접 해보기",h:"가게, 학교, 병원을 어디에?",legend:"한 칸은 250m, 15분은 약 4칸(1km)이에요. 길이 바둑판이라 가로세로 칸 수를 더해요.",
       b:`<p>가게, 학교, 병원을 하나씩만 둘 수 있어요. 어디에 두면 걸어서 15분 안에 닿는 집이 가장 많을까요? 칸을 눌러 옮겨 봐요.</p>`,
       c:S=>{ const c=cover(S.sv); return ctl(picks("옮길 것","br",["가게","학교","병원"],S.br))+`<p>세 곳이 모두 15분 안인 집이 <b>${R(c.all/c.hs.length*100)}%</b>예요. 한 곳도 안 닿는 집은 ${c.none}곳이에요.</p>`; },
       r:`한 곳에 몰아도 가운데 집만 좋아져요. 그래서 15분 동네는 작은 가게와 학교를 곳곳에 둬요.`,
       scene:S=>{ const c=cover(S.sv); return {B:field(svG(S.sv),N,CELL,{hit:"cell",tint:(i,g)=>g===1?["bad","card","sun","green"][c.k(i)]:"pad"})}; }},
      {n:"돌아가는 길",k:"직접 해보기",h:"가까워도 돌아가야 한다면",legend:"한 칸은 250m, 걷는 속도는 1분에 72m예요. 가운데 벽은 건널 수 없는 큰 길이에요.",
       b:`<p>큰 길이나 철길은 건널 곳이 적으면 돌아가야 해요. 가운데 벽의 칸을 눌러 건널목을 만들거나 없애 봐요.</p>`,
       c:S=>{ const w=walk(S.op), n=w.d[T0], reachN=w.d.filter(v=>v<=4).length; return ctl(act("reset","건널목 처음대로",1))+`<p>${n<Infinity?`학교까지 ${n}칸(${num(n*250)}m), 걸어서 <b>${f1(n*250/72)}분</b>이에요. ${n>4?`곧장 가는 길보다 ${f1(n/4)}배 돌아가요.`:"곧장 가는 길이에요."} 15분 안에 닿는 칸은 ${reachN}개예요.`:"건널 곳이 없어서 갈 수 없어요."}</p>`; },
       r:`직선거리가 가까워도 건널 곳이 멀면 닿는 범위가 크게 줄어요. 그래서 걷는 길은 이어짐이 중요해요.`,
       scene:S=>{ const w=walk(S.op), g=Array(TOT).fill(0); g[26]=1; g[T0]=4;
         const B=field(g,N,CELL,{hit:"cell",tint:i=>WALL(i)?(S.op.includes(Math.floor(i/N))?"sun":"navy"):w.path.has(i)?"green":w.d[i]<=4?"acc":null});
         seq(N,r=>r*N+4).filter(i=>!S.op.includes(Math.floor(i/N))).forEach(i=>{ const [x,y]=xy(i,N,CELL); B.push(blk("wl"+i,x-18,y-18,4,36,36,26,"dark",{hit:["cell",i]})); });
         const [hx,hy]=xy(26,N,CELL), [sx,sy]=xy(T0,N,CELL); return {B,L:[pill("lh",hx,hy,44,"집"),pill("ls",sx,sy,44,"학교")]}; }},
      {n:"자전거",k:"직접 해보기",h:"자전거를 타면 동네가 넓어져요",legend:"한 칸은 500m. 걷기 1.2m/s, 자전거 4.2m/s(약 15km/h), 전동 5.6m/s(약 20km/h)예요.",
       b:`<p>같은 시간에 더 빨리 가면 닿는 땅이 넓어져요. 반지름이 2배면 넓이는 4배예요.</p>`,
       c:S=>{ const v=MD[S.md][1], a=reach(v,S.mn,500), n=SH.filter(i=>a.set.includes(i)).length; return ctl(picks("탈것","md",MD.map(m=>m[0]),S.md)+range("시간","mn",S.mn,5,20,5,S.mn+"분","5분","20분"))+`<p>${v}m/s × ${S.mn*60}초 = <b>${num(a.r)}m</b>, 넓이 약 ${f1(Math.PI*a.r*a.r/1e6)}㎢이고 가게 <b>${n}곳</b>에 닿아요.</p>`; },
       r:`자전거 길이 안전하고 보관대가 있어야 많은 사람이 타요. 차와 섞여 달리면 사고가 걱정돼요.`,
       scene:S=>{ const a=new Set(reach(MD[S.md][1],S.mn,500).set), g=Array(TOT).fill(0); SH.forEach(i=>{ g[i]=3; }); g[HOME]=1; return {B:field(g,N,CELL,{tint:i=>a.has(i)?"acc":null})}; }},
      {n:"언덕과 날씨",k:"직접 해보기",h:"오르막과 궂은 날은 걸음을 늦춰요",legend:"경사는 크게 그렸어요. 경사 배율은 등산 연구의 식, 날씨 배율은 어림값이에요.",
       b:`<p>오르막은 걸음을 늦추고, 비나 빙판길은 더 늦춰요. 같은 15분에 닿는 거리가 얼마나 줄어드는지 봐요.</p>`,
       c:S=>{ const f=slope(S.sl), v=1.2*f*WX[S.wx][1]; return ctl(range("오르막 경사","sl",S.sl,0,15,1,S.sl+"%","평지","15%")+picks("날씨","wx",WX.map(x=>x[0]),S.wx))+`<p>걷는 속도가 평지의 <b>${R(f*WX[S.wx][1]*100)}%</b>가 돼요. 15분에 ${num(v*900)}m까지 가요.</p>`; },
       r:`경사 5%는 100m 가는 동안 5m 오르는 정도예요. 휠체어와 유모차에는 이 정도도 힘들어요.`,
       scene:S=>{ const f=slope(S.sl), v=1.2*f*WX[S.wx][1], rise=S.sl*2.4*2.5, B=[prism("ramp",[[-280,0],[-40,0],[-40,Math.max(rise,.5)]],{axis:"y",y:-30,t:60,tone:"dark"}),part("person","me",-150,0,{z:Math.max(rise,0)*(130/240),w:22,d:22,h:38,m:"sun"}),
           part("bar","bf",40,0,{w:50,d:50,h:108,m:"steel",grow:1}),part("bar","bn",120,0,{w:50,d:50,h:Math.max(4,v*90),m:v*900<1080*.8?"bad":"acc",grow:1})];
         return {B,L:[above(B[2],"평지 1,080m",{tone:"mute"}),above(B[3],`지금 ${num(v*900)}m`,{tone:"sun"})],V:[[-290,0,0],[150,0,130]]}; }},
      {n:"걷기 편한 길",k:"직접 해보기",h:"보도가 좁으면 부딪혀요",legend:"붐비는 정도 기준은 설명용 어림값이에요. 20 이하 편안, 40 이하 보통, 60 이하 붐빔이에요.",
       b:`<p>보도가 좁으면 서로 비켜 가야 해요. 간판과 가로등이 차지하는 폭(약 0.5m)을 빼고 따져 봐요.</p>`,
       c:S=>{ const e=SW[S.sw]-.5, f=S.pm/e; return ctl(picks("보도 폭","sw",SW.map(v=>v+"m"),S.sw)+range("지나는 사람","pm",S.pm,10,120,10,"1분에 "+S.pm+"명","적게","많이"))+`<p>쓸 수 있는 폭 ${f1(e)}m에서 폭 1m당 <b>${R(f)}명/분</b>이라 ${lvl(f)}.</p>`; },
       r:`연석과 가로수 띠로 차도와 보도를 나누면 안전해지고 차 소리도 줄어요. 폭은 사람이 많은 곳일수록 넓게 둬요.`,
       scene:S=>{ const w=SW[S.sw], e=w-.5, f=S.pm/e, n=Math.max(2,Math.round(S.pm/10)), ww=w*22, B=[part("pad","sw",0,0,{w:440,d:ww,h:3,m:"steel"}),part("pad","rd",0,-(ww/2+34),{w:440,d:60,h:3,m:"navy"})];
         seq(n,i=>{ const y=(((i*5)%7)/6-.5)*(ww-18); B.push(part("person","p"+i,-200+i*(400/Math.max(n-1,1)),y,{z:3,w:14,d:14,h:28,m:i%2?"sun":"acc"})); });
         return {B,L:[pill("lw",-215,0,3,`보도 폭 ${w}m`,{dy:-48}),pill("lf",215,0,3,`${lvl(f)}`,{dy:-48,tone:f<=20?"ok":f<=40?"sun":"bad"})]}; }},
      {n:"내 동네 점수",k:"직접 해보기",h:"내 동네에 점수를 매겨 봐요",legend:"한 칸은 250m, 걸어서 15분은 약 4칸이에요. 집이 아닌 칸은 서비스 한 곳이 차지해요.",
       b:`<p>가게, 학교, 병원, 공원이 걸어서 15분(4칸) 안에 닿는 집이 많을수록 점수가 올라요. 칸을 눌러 놓아 봐요.</p>`,
       c:S=>{ const t=score(S.g); return ctl(picks("놓을 것","br",["가게","학교","병원","공원"],S.br))+`<p>내 동네 점수는 <b>${R(t.sc)}점</b>이에요. ${t.sc>=90?"훌륭해요!":"빨간 집 쪽에 서비스를 놓아 봐요."} 서비스를 곳곳에 나눌수록 올라가요.</p>`; },
       r:`실제 계획에서는 점수에 길의 안전과 일자리까지 넣기도 해요. 이 점수는 가장 단순한 모형이에요.`,
       scene:S=>{ const t=score(S.g); return {B:field(S.g,N,CELL,{hit:"cell",tint:(i,c)=>c===1?["bad","bad","card","sun","green"][t.k(i)]:null})}; }}
    ]};
})();

/* ───────── 도시가 더운 까닭 ───────── */
const H=(()=>{
  const N=8, CELL=44;
  const sunF=h=>Math.max(0,Math.sin(Math.PI*(h-6)/12)), airT=h=>25+8*Math.max(0,Math.sin(Math.PI*(h-8)/12));
  const SURF=[["풀밭",3],["아스팔트",22],["그늘진 아스팔트",4],["물",-3]], surf=(h,k)=>airT(h)+SURF[k][1]*sunF(h);
  const WS=[10,20,40], svf=(h,w)=>Math.cos(Math.atan(2*h/w));
  const START=seq(64,i=>{ const [r,c]=rc(i,N); return r===3||c===3?8:((r*7+c*3)%5===0?2:1); }), T0=mean(tmap(START,N));
  const BR=[6,7,0,1], mm=a=>[Math.min(...a),Math.max(...a)];
  const RF=[["짙은 색",.1],["회색",.3],["연한 색",.5],["흰색",.7]], roofT=a=>33+(1-a)*40;
  const COP=[2,3,4], heat=(n,c)=>n*2*(1+1/c), area=40000;
  const G6=seq(64,i=>i%N===0?0:1);
  // 하루 온도 지도: 공기 온도 + 낮에 더 받는 열 × 햇빛 + 밤에 내놓는 열 × (1 − 햇빛)
  const DD=[.5,4,4,5,2,6,-2,-3,7,4], DN=[-1,3,3,3.5,1,4,-1.5,.5,4,3];
  const GA=seq(64,i=>{ const [r,c]=rc(i,N); return r%3===2||c%3===2?8:((r+c)%4===0?2:1); });
  const GB=GA.map((c,i)=>c===8?8:[9,18,29,38,45,54,12,22,33,41,50,3].includes(i)?6:[27,28,35].includes(i)?7:c);
  const dayMap=(g,h)=>smooth(g.map(c=>airT(h)+sunF(h)*DD[c]+(1-sunF(h))*DN[c]),N);
  const rel=(t,h)=>tcol(32+t-airT(h));
  return {id:"heatisland",title:"도시가 더운 까닭",sub:"같은 날 같은 하늘인데 도시가 시골보다 더운 까닭을 찾아봐요.",legend:EX,key:"열섬 아스팔트 그늘 반사율 에어컨 바람길 천공률 열대야 온도 지도",
    init:()=>({step:0,hr:12,hh:20,ww:1,g:[...START],br:0,cell:0,rf:0,ac:1000,cop:1,m7:0,h7:14}),
    enter:S=>{ S.g=S.step===5?[...G6]:[...START]; },
    changed:(S,k)=>{ if(k!=="cell") return; if(S.step===2){ const c=BR[S.br]; S.g[S.cell]=S.g[S.cell]===c?(c===1?0:1):c; } else if(S.step===5) S.g[S.cell]=S.g[S.cell]===1?0:1; },
    acts:{reset:S=>{ S.g=[...G6]; }},
    goals:[["그늘 없는 낮",0],["건물이 가두는 열",1],["나무와 물의 힘",2],["지붕 색과 반사",3],["에어컨이 뱉는 열",4],["바람길 터 주기",5],["하루 온도 지도",6]],
    hud:S=>{ const s=S.step;
      if(s===0) return [["시각",S.hr+"시",0],["공기",f1(airT(S.hr))+"°C",0],["아스팔트",f1(surf(S.hr,1))+"°C",1]];
      if(s===1){ const hw=S.hh/WS[S.ww]; return [["높이 ÷ 길 폭",f1(hw),0],["하늘이 보이는 정도",R(svf(S.hh,WS[S.ww])*100)+"%",1]]; }
      if(s===2){ const t=tmap(S.g,N), [a,b]=mm(t); return [["평균 기온",f1(mean(t))+"°C",1],["가장 더운 칸",f1(b)+"°C",0],["가장 시원한 칸",f1(a)+"°C",0]]; }
      if(s===3){ const a=RF[S.rf][1]; return [["지붕 색",RF[S.rf][0],0],["햇빛 흡수",num((1-a)*800)+"W/㎡",1],["지붕 표면",R(roofT(a))+"°C",1]]; }
      if(s===4){ const k=heat(S.ac,COP[S.cop]), w=k*1000/area; return [["내뿜는 열",num(k)+"kW",1],["1㎡당",f1(w)+"W",1],["햇빛의",f1(w/8)+"%",0]]; }
      if(s===5){ const t=tmap(S.g,N,true), v=windAt(S.g,N), open=seq(N,r=>v[r*N+N-1]*WF[S.g[r*N+N-1]]>=.75?1:0).reduce((a,b)=>a+b,0); return [["평균 기온",f1(mean(t))+"°C",1],["바람 닿는 줄",open+" / 8",1]]; }
      const t=dayMap(S.m7?GB:GA,S.h7), [a,b]=mm(t); return [["시각",S.h7+"시",0],["도시 평균",f1(mean(t))+"°C",0],["가장 큰 차",f1(b-a)+"°C",1]]; },
    steps:[
      {n:"그늘 없는 낮",k:"직접 해보기",h:"햇볕 아래 아스팔트는 얼마나 뜨거울까요?",legend:"한여름 맑은 날의 예시예요. 해가 높을수록 땅이 더 달궈진다고 두었어요.",
       b:`<p>햇볕을 받은 땅은 공기보다 더 뜨거워져요. 어두운 아스팔트는 열을 많이 받고, 풀과 물은 덜 달궈져요.</p>`,
       c:S=>ctl(range("시각","hr",S.hr,6,20,1,S.hr+"시","6시","20시"))+`<p>공기는 ${f1(airT(S.hr))}°C인데 아스팔트는 <b>${f1(surf(S.hr,1))}°C</b>예요. 풀밭은 ${f1(surf(S.hr,0))}°C, 그늘진 곳은 ${f1(surf(S.hr,2))}°C예요.</p>`,
       r:`그늘이 있으면 아스팔트도 크게 시원해져요. 길 위에 그늘을 만드는 건 빠르고 값싼 방법 중 하나예요.`,
       scene:S=>{ const X=[-210,-70,70,210], B=[], L=[]; SURF.forEach(([nm],k)=>{ const t=surf(S.hr,k), p=part("pad","s"+k,X[k],0,{w:100,d:100,h:6,m:tcol(t)}); B.push(p); L.push(under(p,nm),pill("tp"+k,X[k],0,k===2?100:k===3?40:8,f1(t)+"°C",{dy:-24,tone:t>=40?"bad":t>=33?"sun":"ok"})); });
         B.push(part("city4Tree","tr",70,0,{z:6,w:50,d:50,h:90})); return {B,L}; }},
      {n:"열을 가두는 건물",k:"직접 해보기",h:"건물 사이 좁은 길은 밤에도 더워요",legend:"길 가운데에서 지붕 끝이 보이는 각도로 하늘이 보이는 비율을 계산했어요.",
       b:`<p>땅의 열은 밤에 하늘로 나가야 식어요. 높은 건물 사이의 좁은 길은 하늘이 좁게 보여서 열이 잘 못 빠져요.</p>`,
       c:S=>{ const w=WS[S.ww], hw=S.hh/w, p=svf(S.hh,w)*100; return ctl(range("건물 높이","hh",S.hh,5,60,5,S.hh+"m","5m","60m")+picks("길 폭","ww",WS.map(v=>v+"m"),S.ww))+`<p>높이 ÷ 폭 = ${f1(hw)}. 길 가운데에서 보이는 하늘은 <b>${R(p)}%</b>예요. ${p<50?"열이 빠져나가기 어려워서 밤에 천천히 식어요.":"열이 비교적 잘 빠져나가요."}</p>`; },
       r:`하늘이 보이는 정도를 천공률이라고 해요. 빽빽한 곳은 밤에 덜 식는 경향이 있어요.`,
       scene:S=>{ const w=WS[S.ww], u=w*1.5, hu=S.hh*1.5, p=svf(S.hh,w), n=Math.max(1,Math.round(p*5)), t1=part("tower","bl",0,-(u/2+20),{w:220,d:40,h:hu,m:"white"}), t2=part("tower","br",0,u/2+20,{w:220,d:40,h:hu,m:"white"}), st=part("pad","st",0,0,{w:220,d:u,h:2,m:"navy"});
         return {B:[st,t1,t2],L:[above(t1,"높이 "+S.hh+"m"),under(st,"길 폭 "+w+"m"),pill("sk",0,0,hu+110,`하늘로 ${R(p*100)}%`,{tone:p<.5?"bad":"ok"})],W:seq(n,i=>({p:[[-90+i*45,0,4],[-90+i*45,0,hu+90]],tone:"sun",arrow:1,flow:go2(1.8,"sun",1)})),V:[[0,0,hu+130]]}; }},
      {n:"나무와 물",k:"직접 해보기",h:"나무와 물로 도시를 식혀 봐요",legend:"한여름 오후 어림값: 건물 35, 길 38, 풀 32, 나무 30, 물 29°C. 파랑은 시원, 빨강은 뜨거워요.",
       b:`<p>나무는 그늘을 만들고 잎에서 물을 내보내 열을 가져가요. 물은 쉽게 뜨거워지지 않아요. 칸을 칠해 평균을 1°C 낮춰 봐요.</p>`,
       c:S=>{ const t=tmap(S.g,N), a=mean(t); return ctl(picks("놓을 것","br",["나무","물","풀밭","건물"],S.br))+`<p>평균 <b>${f1(a)}°C</b>로 처음보다 ${f1(Math.abs(T0-a))}°C ${T0>=a?"낮아요":"높아요"}. ${T0-a>=1?"1°C 넘게 식혔어요!":"나무가 옆 칸까지 조금 식혀요."}</p>`; },
       r:`온도 지도의 숫자는 설명용이에요. 실제로는 나무 종류, 물이 흐르는지, 바람에 따라 달라요.`,
       scene:S=>{ const t=tmap(S.g,N); return {B:field(S.g,N,CELL,{hit:"cell",tint:i=>tcol(t[i])})}; }},
      {n:"지붕 색",k:"직접 해보기",h:"밝은 지붕은 햇빛을 되돌려요",legend:"한여름 한낮 햇빛 800W/㎡, 공기 33°C일 때의 예시예요. 지붕 온도는 33 + (1 − 반사율) × 40°C로 어림했어요.",
       b:`<p>지붕이 햇빛을 되돌리는 정도를 <b>반사율</b>이라고 해요. 밝은 지붕일수록 되돌려서 덜 뜨거워져요.</p>`,
       c:S=>{ const a=RF[S.rf][1]; return ctl(picks("지붕 색","rf",RF.map(r=>r[0]),S.rf))+`<p>햇빛의 <b>${R(a*100)}%</b>를 되돌리고 ${num((1-a)*800)}W/㎡를 받아들여요. 지붕 표면은 약 ${R(roofT(a))}°C예요.</p>`; },
       r:`흰 지붕은 때가 타면 반사율이 떨어지고, 겨울에는 따뜻함도 덜 받아요. 그래서 지역에 맞게 골라요.`,
       scene:S=>{ const M=["navy","steel","card","white"], B=[], L=[]; RF.forEach(([nm,a],k)=>{ const x=-210+k*140, T=roofT(a), h=part("city4House","r"+k,x,-30,{w:70,d:70,h:80,m:M[k]}), b=part("bar","b"+k,x,90,{w:50,d:40,h:(T-30)*3,m:k===S.rf?"sun":"steel",grow:1}); B.push(h,b); L.push(above(b,R(T)+"°C",{tone:k===S.rf?"sun":"mute"}),under(b,nm)); }); return {B,L}; }},
      {n:"에어컨 열",k:"직접 해보기",h:"에어컨은 열을 밖으로 옮겨요",legend:"에어컨 한 대가 2kW를 식히고, 200m×200m 블록에 있다고 둔 예시예요. 효율은 전기 1이 옮기는 열이에요.",
       b:`<p>에어컨은 방의 열을 밖으로 옮기는 기계예요. 옮긴 열에 전기가 낸 열까지 더해서 바깥에 내보내요.</p>`,
       c:S=>{ const k=heat(S.ac,COP[S.cop]), w=k*1000/area; return ctl(range("에어컨 수","ac",S.ac,0,2000,100,num(S.ac)+"대","0대","2,000대")+picks("효율","cop",COP.map(c=>c+""),S.cop))+`<p>바깥으로 <b>${num(k)}kW</b>를 내보내요. 블록 1㎡당 ${f1(w)}W로, 한낮 햇빛의 ${f1(w/8)}%예요.</p>`; },
       r:`바깥이 더워지면 에어컨이 더 일하고 열이 더 나가요. 이 되풀이를 끊으려면 건물이 열을 덜 받게 하는 게 먼저예요.`,
       scene:S=>{ const k=heat(S.ac,COP[S.cop]), w=k*1000/area/8, n=S.ac?Math.min(6,Math.ceil(S.ac/350)):0, B=[part("pad","blk",0,0,{w:290,d:200,h:4,m:w<3?"green":w<6?"sun":w<10?"card":"bad"})], W=[];
         seq(6,i=>{ const x=-90+(i%3)*90, y=-45+Math.floor(i/3)*90; B.push(part("tower","t"+i,x,y,{z:4,w:50,d:50,h:90,m:"white"})); if(i<n) W.push({p:[[x,y,100],[x,y,200]],tone:"bad",arrow:1,flow:go2(1.6,"bad",1)}); });
         return {B,L:[pill("hk",0,0,214,`바깥으로 ${num(k)}kW`,{tone:n>3?"bad":"sun"})],W,V:[[0,0,230]]}; }},
      {n:"바람길",k:"직접 해보기",h:"건물 사이로 바람 길을 터 줘요",legend:"바람은 왼쪽에서 오른쪽으로 불고, 건물 한 칸을 지날 때마다 4분의 1이 줄어든다고 둔 예시예요.",
       b:`<p>바람은 도시의 열을 밖으로 실어 가요. 건물이 줄지어 있으면 바람이 막혀 안쪽이 더 뜨거워져요. 건물을 눌러 지워 길을 터 봐요.</p>`,
       c:S=>{ const t=tmap(S.g,N,true), v=windAt(S.g,N), open=seq(N,r=>v[r*N+N-1]*WF[S.g[r*N+N-1]]>=.75?1:0).reduce((a,b)=>a+b,0); return ctl(act("reset","처음대로",1))+`<p>평균 <b>${f1(mean(t))}°C</b>예요. 바람이 끝까지 닿는 줄은 ${open}/8이에요. ${open?"뚫린 줄 둘레가 시원해졌어요.":"모든 줄이 막혀 있어요."}</p>`; },
       r:`실제 바람길은 산과 강에서 도시로 이어지는 길을 살려요. 건물의 방향과 높이도 함께 봐요.`,
       scene:S=>{ const t=tmap(S.g,N,true), v=windAt(S.g,N), x0=-N*CELL/2-10, x1=N*CELL/2+10; return {B:field(S.g,N,CELL,{hit:"cell",tint:i=>tcol(t[i])}),W:seq(N,r=>{ const y=(r-(N-1)/2)*CELL, e=v[r*N+N-1]*WF[S.g[r*N+N-1]]; return {p:[[x0,y,50],[x1,y,50]],tone:"sun",arrow:1,flow:{n:Math.max(1,Math.round(e*3)),dur:1.2+(1-e)*3,tone:"sun"}}; })}; }},
      {n:"온도 지도",k:"직접 해보기",h:"하루 동안 온도 지도가 바뀌어요",legend:"색은 그 시각 공기 온도와의 차이예요. 숫자는 설명용 예시예요.",
       b:`<p>해가 지면 시골은 빨리 식어요. 도시는 낮에 모은 열을 밤에 천천히 내놓아요. 시각을 움직여 견줘 봐요.</p>`,
       c:S=>{ const t=dayMap(S.m7?GB:GA,S.h7), [a,b]=mm(t); return ctl(picks("도시","m7",["콘크리트 도시","나무와 물이 있는 도시"],S.m7)+range("시각","h7",S.h7,6,22,1,S.h7+"시","6시","22시"))+`<p>가장 더운 칸과 시원한 칸이 <b>${f1(b-a)}°C</b> 차이예요. ${S.h7>=19?"해가 져도 길과 건물이 낮의 열을 내놓아요.":S.h7<=8?"아침에는 아직 차이가 작아요.":S.h7<=16?"낮에는 길과 건물이 가장 뜨거워요.":"해가 기울어도 길과 건물은 아직 뜨거워요."}</p>`; },
       r:`밤에도 기온이 높게 이어지면 열대야가 더 잦아져요. 열대야는 밤 최저기온이 25°C 이상인 밤이에요.`,
       scene:S=>{ const g=S.m7?GB:GA, t=dayMap(g,S.h7); return {B:field(g,N,CELL,{tint:i=>rel(t[i],S.h7)})}; }}
    ]};
})();

/* ───────── 공원과 나무 ───────── */
const G=(()=>{
  const N=8, CELL=44, R10=10, C10=36;
  // 나무: 증발하는 물 1L는 열 2.45MJ(=0.68kWh)를 가져가요
  const WL=[20,50,100,200], kwh=L=>L*2.45/3.6;
  // 공원 합계 10ha(칸 10개)를 1, 2, 5, 10곳에 나눠 놓기. 한 칸은 100m
  const PN=[1,2,5,10], CEN={1:[44],2:[22,77],5:[11,17,54,81,88],10:[12,16,29,40,44,58,72,76,94,99]};
  const parksAt=n=>{ const taken=new Set(), k=10/n; CEN[n].forEach(c=>{ seq(100,i=>i).filter(i=>!taken.has(i)).sort((a,b)=>eud(a,c,R10)-eud(b,c,R10)||a-b).slice(0,k).forEach(i=>taken.add(i)); }); return [...taken]; };
  const near=(parks,nn)=>seq(nn*nn,i=>parks.includes(i)?0:Math.min(...parks.map(p=>eud(i,p,nn))));
  const dTint=d=>d<=2?"green":d<=3?"sun":"bad";
  const pstat=(parks,nn)=>{ const d=near(parks,nn), rest=seq(nn*nn,i=>i).filter(i=>!parks.includes(i)); return {d,cov:rest.filter(i=>d[i]<=3).length/rest.length,avg:mean(rest.map(i=>d[i]*100/72))}; };
  // 빗물: 포장 0.9, 풀·나무 0.15
  const RN=[20,50,100], runC=g=>.9*(1-g/100)+.15*g/100;
  // 소음: 자동차길 10m에서 75dB, 거리 두 배에 3dB, 나무 띠 1m에 0.15dB
  const DN=[60,100,150,200], noise=(d,b)=>75-3*Math.log2(d/10)-.15*b;
  // 공원이 없는 동네 / 있는 동네
  const A5=seq(64,i=>{ const [r,c]=rc(i,N); return r%3===2||c%3===2?8:1; }), B5=A5.map((c,i)=>c!==8&&[9,13,27,36,50,54].includes(i)?6:c), CR=[.2,.9,.9,.9,.6,.9,.15,.3,.95,.9];
  const cmpStat=g=>{ const pk=seq(64,i=>g[i]===6?i:-1).filter(i=>i>=0), t=tmap(g,N); return {t:mean(t),walk:pk.length?pstat(pk,N).avg:null,run:mean(g.map(c=>CR[c]))}; };
  // 네 동네에 공원 하나씩
  const Q=i=>{ const [r,c]=rc(i,N); return (r>=4?2:0)+(c>=4?1:0); }, START6=[0,1,8,9];
  // 옥상 정원
  const RN2=[10,30,60];
  // 도시 한 판
  const BR=[1,2,3,4,9,5,6,8], START8=seq(64,i=>{ const [r,c]=rc(i,N); return r===3||c===3?8:1; });
  const EXC=[[1,1,6],[1,6,6],[6,1,6],[6,6,6],[2,2,3],[2,5,3],[5,2,3],[5,5,3],[2,1,4],[5,6,4],[2,6,9],[5,1,9],[1,0,2],[1,7,2],[6,0,2],[6,7,2],[0,5,5]];
  const EX8=(()=>{ const g=[...START8]; EXC.forEach(([r,c,v])=>{ g[r*N+c]=v; }); return g; })();
  const sc8=g=>{ const hs=seq(64,i=>i).filter(i=>g[i]===1||g[i]===2), k=i=>[3,4,9,6].filter(c=>g.some((x,j)=>x===c&&man(i,j,N)<=4)).length;
    const walk=hs.length?mean(hs.map(k))/4*20:0, ppl=g.reduce((a,c)=>a+(c===1?625:c===2?1875:0),0), dens=ppl/4, den=dens<10000?20*dens/10000:dens<=30000?20:Math.max(0,20-(dens-30000)/1000);
    const t=tmap(g,N), avg=mean(t), heat=Math.max(0,Math.min(20,(36-avg)/5*20)), fac=g.filter(c=>c===5).length, bad=hs.filter(i=>g.some((x,j)=>x===5&&man(i,j,N)<=2)).length, con=!fac?10:hs.length?20*(1-bad/hs.length):0;
    const rd=g.filter(c=>c===8).length/64, road=rd<.1?20*rd/.1:rd<=.25?20:Math.max(0,20*(1-(rd-.25)/.25));
    const parts=[["15분 동네",walk],["밀도",den],["기온",heat],["공장과 거리",con],["길",road]]; return {parts,total:parts.reduce((a,p)=>a+p[1],0),dens,avg,rd,t,hs,k}; };
  return {id:"green",title:"공원과 나무",sub:"나무 한 그루에서 도시 계획 한 판까지, 초록이 하는 일을 계산해요.",legend:EX,key:"공원 나무 그늘 증발 빗물 소음 옥상 정원 녹지 도시 계획 점수",
    init:()=>({step:0,cr:5,wl:2,pn:0,gr:20,rn:1,dn:1,bw:0,cmp:0,g:[...START8],cell:0,br:0,pk:[...START6],sd:10,rn2:1}),
    enter:S=>{ S.g=S.step===7?[...START8]:[...A5]; S.pk=[...START6]; },
    changed:(S,k)=>{ if(k!=="cell") return; if(S.step===5){ const i=S.pk.indexOf(S.cell); if(i>=0) S.pk.splice(i,1); else if(S.pk.length<4) S.pk.push(S.cell); } else if(S.step===7){ const c=BR[S.br]; S.g[S.cell]=S.g[S.cell]===c?0:c; } },
    acts:{reset:S=>{ S.pk=[...START6]; }, ex:S=>{ S.g=[...EX8]; }, clear:S=>{ S.g=[...START8]; }},
    goals:[["나무 한 그루의 일",0],["공원 크기와 거리",1],["빗물 스며들기",2],["나무 띠와 소음",3],["공원 있는 동네",4],["동네마다 하나씩",5],["옥상 정원",6],["도시 한 판",7]],
    hud:S=>{ const s=S.step;
      if(s===0){ const a=Math.PI*S.cr*S.cr, k=kwh(WL[S.wl]); return [["그늘",R(a)+"㎡",1],["가져가는 열",f1(k)+"kWh",1],["에어컨 몫",R(k/2)+"시간",0]]; }
      if(s===1){ const n=PN[S.pn], t=pstat(parksAt(n),R10); return [["공원 한 곳",10/n+"ha",0],["5분 안에 닿는 집",R(t.cov*100)+"%",1],["평균 걷기",f1(t.avg)+"분",1]]; }
      if(s===2){ const V=RN[S.rn], run=runC(S.gr)*V; return [["내린 비",V+"톤",0],["흘러가는 물",f1(run)+"톤",1],["스며드는 물",f1(V-run)+"톤",1]]; }
      if(s===3){ const L=noise(DN[S.dn],S.bw); return [["집 앞 소리",f1(L)+"dB",1],["나무 띠가 줄인",f1(.15*S.bw)+"dB",0]]; }
      if(s===4){ const t=cmpStat(S.cmp?B5:A5); return [["평균 기온",f1(t.t)+"°C",1],["공원까지",t.walk===null?"공원 없음":f1(t.walk)+"분",1]]; }
      if(s===5){ const t=pstat(S.pk.length?S.pk:[0],N), touch=new Set(S.pk.map(Q)).size; return [["공원 있는 동네",touch+" / 4",1],["5분 안에 닿는 집",S.pk.length?R(t.cov*100)+"%":"0%",1],["공원",S.pk.length+" / 4곳",0]]; }
      if(s===6){ const cap=S.sd*2.5, kept=Math.min(RN2[S.rn2],cap); return [["머금는 비",f1(kept)+"mm",1],["흐르는 비",f1(RN2[S.rn2]-kept)+"mm",1],["흙 무게",S.sd*15+"kg/㎡",S.sd*15>150?1:0]]; }
      const t=sc8(S.g); return [["도시 점수",R(t.total)+"점",1],["밀도",num(t.dens)+"명/㎢",0],["평균 기온",f1(t.avg)+"°C",0],["길",R(t.rd*100)+"%",0]]; },
    steps:[
      {n:"나무 한 그루",k:"직접 해보기",h:"나무는 그늘과 증발로 식혀요",legend:"하루 증발하는 물은 나무 크기와 날씨에 따라 크게 달라요. 물 1L가 증발하며 열 2.45MJ을 가져가요.",
       b:`<p>나무는 그늘을 만들고, 잎에서 물을 증발시켜 열을 가져가요. 얼마나 되는지 계산해 봐요.</p>`,
       c:S=>{ const a=Math.PI*S.cr*S.cr, L=WL[S.wl], k=kwh(L); return ctl(range("잎이 덮은 반지름","cr",S.cr,2,8,1,S.cr+"m","2m","8m")+picks("하루 증발하는 물","wl",WL.map(v=>v+"L"),S.wl))+`<p>그늘은 π × ${S.cr}² = <b>${R(a)}㎡</b>예요. 물 ${L}L가 증발하면 ${f1(k)}kWh를 가져가요. 에어컨(2kW) ${R(k/2)}시간 몫이에요.</p>`; },
       r:`나무는 전기 없이 바깥 공기를 식혀 줘요. 물이 모자라면 증발이 줄어서 효과도 줄어요.`,
       scene:S=>{ const q=S.cr*17.7, t=part("city4Tree","tr",0,0,{z:1,w:S.cr*10,d:S.cr*10,h:40+S.cr*9}), p=part("pad","sh",0,0,{w:q,d:q,h:1,m:"off"}); return {B:[p,t],L:[above(t,`그늘 ${R(Math.PI*S.cr*S.cr)}㎡`,{tone:"sun"}),under(p,`물 ${WL[S.wl]}L → 열 ${f1(kwh(WL[S.wl]))}kWh`)]}; }},
      {n:"공원과 거리",k:"직접 해보기",h:"크게 한 곳, 작게 여러 곳?",legend:"한 칸은 100m(1ha), 공원 넓이의 합은 10ha예요. 걷는 속도는 1분에 72m예요. 초록은 2칸, 노랑은 3칸 안이에요.",
       b:`<p>공원 넓이가 같다면 한곳에 크게 둘까요, 여러 곳에 나눌까요? 걸어서 5분(300m) 안에 닿는 집이 달라져요.</p>`,
       c:S=>{ const n=PN[S.pn], t=pstat(parksAt(n),R10); return ctl(picks("공원을 나누는 수","pn",PN.map(v=>v+"곳"),S.pn))+`<p>한 곳이 ${10/n}ha예요. 5분 안에 닿는 집은 <b>${R(t.cov*100)}%</b>, 가장 가까운 공원까지 평균 ${f1(t.avg)}분이에요.</p>`; },
       r:`큰 공원은 숲과 운동장처럼 할 수 있는 일이 많고, 작은 공원은 가까워서 자주 가요. 둘 다 필요해요.`,
       scene:S=>{ const pk=parksAt(PN[S.pn]), t=pstat(pk,R10), g=seq(100,i=>pk.includes(i)?6:0); return {B:field(g,R10,C10,{tint:(i,c)=>c===6?null:dTint(t.d[i])})}; }},
      {n:"빗물",k:"직접 해보기",h:"풀과 흙은 빗물을 머금어요",legend:"땅 1,000㎡ 기준이에요. 흐름 계수는 포장 0.9, 풀·나무 0.15로 둔 예시예요.",
       b:`<p>빗물이 땅에 스며들면 하수관으로 덜 몰려요. 포장이 많으면 대부분 흘러가요. 비 한 번에 흐르는 물을 구해 봐요.</p>`,
       c:S=>{ const V=RN[S.rn], run=runC(S.gr)*V; return ctl(range("풀·나무 땅","gr",S.gr,0,100,10,S.gr+"%","모두 포장","모두 풀")+picks("내린 비","rn",RN.map(v=>v+"mm"),S.rn))+`<p>비 ${V}톤 중 <b>${f1(run)}톤</b>은 하수관으로 흘러가고 ${f1(V-run)}톤은 스며들어요.</p>`; },
       r:`실제로는 땅이 이미 젖었거나 흙 종류에 따라 스며드는 양이 달라요. 흐름 계수는 어림값이에요.`,
       scene:S=>{ const V=RN[S.rn], run=runC(S.gr)*V, hw=(1-S.gr/100)*240, B=[]; if(hw>1) B.push(part("pad","hd",-120+hw/2-20,0,{w:hw,d:120,h:4,m:"navy"})); if(S.gr>0) B.push(part("pad","gp",-120+hw+(240-hw)/2-20,0,{w:240-hw,d:120,h:4,m:"green"}));
         seq(Math.round(S.gr/25),i=>B.push(part("city4Tree","t"+i,100-i*38,i%2?-30:30,{z:4,w:24,d:24,h:40})));
         const b1=part("bar","ru",150,60,{w:44,d:44,h:Math.max(3,run*1.4),m:"acc",grow:1}), b2=part("bar","so",250,-60,{w:44,d:44,h:Math.max(3,(V-run)*1.4),m:"green",grow:1}); B.push(b1,b2);
         return {B,L:[above(b1,`흘러가요 ${f1(run)}톤`,{tone:"sun"}),above(b2,`스며요 ${f1(V-run)}톤`,{tone:"ok"})],V:[[-140,-60,0],[280,-60,150],[150,80,0]]}; }},
      {n:"나무 띠",k:"직접 해보기",h:"나무는 소리도 줄여 줄까요?",legend:"자동차길은 10m에서 75dB, 거리가 두 배면 3dB 줄고 나무 띠는 1m마다 0.15dB 줄인다고 둔 예시예요.",
       b:`<p>나무 띠는 소리를 조금 줄이고 도로가 눈에 안 보이게 가려요. 거리와 폭을 바꿔 집 앞 소리를 재 봐요.</p>`,
       c:S=>{ const L=noise(DN[S.dn],S.bw); return ctl(picks("집까지 거리","dn",DN.map(v=>v+"m"),S.dn)+range("나무 띠 폭","bw",S.bw,0,30,5,S.bw+"m","없음","30m"))+`<p>집 앞 소리는 <b>${f1(L)}dB</b>예요. ${L<=60?"대화 소리쯤(60dB 이하)이에요.":"아직 대화 소리(60dB)보다 커요."}</p>`; },
       r:`나무 띠만으로는 큰 소리를 막기 어려워요. 방음벽과 거리를 함께 쓰고, 눈에 안 보이면 덜 시끄럽게 느낀다는 연구도 있어요.`,
       scene:S=>{ const d=DN[S.dn], L=noise(d,S.bw), rd=part("pad","rd",0,-130,{w:300,d:36,h:3,m:"navy"}), h=part("city4House","hs",0,-130+d,{w:36,d:36,h:44,m:L<=60?"green":"bad"}), B=[rd,h], rows=Math.ceil(S.bw/15);
         seq(rows*6,i=>B.push(part("city4Tree","t"+i,-100+(i%6)*40,-130+30+Math.floor(i/6)*15,{z:0,w:24,d:24,h:40})));
         return {B,L:[above(h,f1(L)+"dB",{tone:L<=60?"ok":"bad"}),under(h,d+"m"),{id:"lrd",x:-150,y:-130,z:3,dy:-30,text:"자동차길 75dB",tone:"mute"}],V:[[0,-150,0],[0,80,0]]}; }},
      {n:"있는 동네",k:"직접 해보기",h:"공원이 있는 동네와 없는 동네",legend:"작은 모형으로 계산한 값이에요. 한 칸은 100m, 공원은 6칸이에요.",
       b:`<p>같은 크기의 두 동네를 견줘 봐요. 공원 몇 곳이 기온, 걷는 거리, 빗물에 어떤 차이를 만들까요?</p>`,
       c:S=>{ const a=cmpStat(A5), b=cmpStat(B5); return ctl(picks("동네","cmp",["공원이 없는 동네","공원이 있는 동네"],S.cmp))+table(["","공원 없음","공원 있음"],[["평균 기온",f1(a.t)+"°C",f1(b.t)+"°C"],["공원까지 걷기","없어요",f1(b.walk)+"분"],["빗물 흐름",R(a.run*100)+"%",R(b.run*100)+"%"]]); },
       r:`숫자는 단순한 모형이에요. 실제로는 공원의 크기와 모양, 나무 종류에 따라 효과가 달라져요.`,
       scene:S=>{ const g=S.cmp?B5:A5, t=tmap(g,N); return {B:field(g,N,CELL,{tint:i=>tcol(t[i])})}; }},
      {n:"하나씩 놓기",k:"직접 해보기",h:"동네마다 공원 하나씩",legend:"한 칸은 100m(1ha), 걷는 속도는 1분에 72m예요. 초록은 2칸 안, 노랑은 3칸(약 5분) 안이에요.",
       b:`<p>공원 4곳을 동네마다 하나씩 놓아 봐요. 칸을 누르면 놓이고, 한 번 더 누르면 사라져요.</p>`,
       c:S=>{ const t=pstat(S.pk.length?S.pk:[0],N), touch=new Set(S.pk.map(Q)).size; return ctl(act("reset","처음대로",1))+`<p>공원이 있는 동네는 ${touch}/4곳, 5분 안에 닿는 집은 <b>${S.pk.length?R(t.cov*100):0}%</b>예요. ${touch===4?"동네마다 하나씩 놓았어요!":S.pk.length<4?"더 놓을 수 있어요.":"공원이 없는 동네로 옮겨 봐요."}</p>`; },
       r:`공원이 없는 동네에는 작은 공원이라도 먼저 두는 게 좋아요. 가까운 공원이 더 자주 쓰이는 경향이 있어요.`,
       scene:S=>{ const t=S.pk.length?pstat(S.pk,N):{d:Array(64).fill(9)}, g=seq(64,i=>S.pk.includes(i)?6:0), B=field(g,N,CELL,{hit:"cell",tint:(i,c)=>c===6?null:dTint(t.d[i])}); const L=[[1.5,1.5],[1.5,5.5],[5.5,1.5],[5.5,5.5]].map(([r,c],k)=>pill("q"+k,(c-3.5)*CELL,(r-3.5)*CELL,0,"동네 "+(k+1),{dy:-4,tone:"mute"})); return {B,L}; }},
      {n:"옥상 정원",k:"직접 해보기",h:"지붕 위의 빗물 저금통",legend:"흙 1cm가 빗물 2.5mm를 머금고, 젖은 흙은 1cm에 15kg/㎡라고 둔 예시예요. 이 지붕은 150kg/㎡까지 견뎌요.",
       b:`<p>옥상에 흙과 풀을 깔면 지붕이 빗물을 머금어요. 하지만 흙은 무거워서 지붕이 견딜 수 있어야 해요.</p>`,
       c:S=>{ const cap=S.sd*2.5, V=RN2[S.rn2], kept=Math.min(V,cap), kg=S.sd*15; return ctl(range("흙 두께","sd",S.sd,0,30,5,S.sd+"cm","없음","30cm")+picks("내린 비","rn2",RN2.map(v=>v+"mm"),S.rn2))+`<p>흙이 비를 ${f1(cap)}mm까지 머금어, ${V}mm 중 ${f1(V-kept)}mm가 흘러요. 무게는 ${kg}kg/㎡예요.${kg>150?" <b>지붕이 못 견뎌요!</b>":""}</p>`; },
       r:`실제로는 방수층, 뿌리 막이, 배수판이 함께 있어야 해요. 얇은 흙에는 풀이 잘 맞아요.`,
       scene:S=>{ const cap=S.sd*2.5, V=RN2[S.rn2], kept=Math.min(V,cap), kg=S.sd*15, top=90+Math.max(0,S.sd*.7), B=[part("tower","bd",0,0,{w:100,d:100,h:90,m:"white"})];
         if(S.sd>0){ B.push(part("pad","rf",0,0,{z:90,w:92,d:92,h:Math.max(2,S.sd*.7),m:"green"})); [[-22,-22],[22,0],[-22,24]].forEach(([x,y],i)=>B.push(part("city4Tree","t"+i,x,y,{z:top,w:20,d:20,h:30}))); }
         const b1=part("bar","kp",160,70,{w:40,d:40,h:Math.max(3,kept*2),m:"green",grow:1}), b2=part("bar","rn",280,-70,{w:40,d:40,h:Math.max(3,(V-kept)*2),m:"acc",grow:1}); B.push(b1,b2);
         return {B,L:[pill("wt",0,0,top+40,kg+"kg/㎡",{tone:kg>150?"bad":"ok"}),above(b1,`머금어요 ${f1(kept)}mm`,{tone:"ok"}),above(b2,`흘러요 ${f1(V-kept)}mm`,{tone:"sun"})],V:[[0,0,top+60],[290,-70,0],[160,80,0]]}; }},
      {n:"도시 한 판",k:"직접 해보기",h:"모든 것을 합쳐 도시를 짜요",legend:"한 칸은 250m, 집 625명, 아파트 1,875명이에요. 항목: 15분 동네, 밀도, 기온, 공장과 거리, 길. 설명용 숫자예요.",
       b:`<p>배운 것을 합쳐 도시 한 판을 짜요. 다섯 항목이 각각 20점이에요.</p>`,
       c:S=>{ const t=sc8(S.g), low=[...t.parts].sort((a,b)=>a[1]-b[1])[0]; return ctl(picks("놓을 것","br",BR.map(c=>NM[c]),S.br)+act("ex","예시 불러오기",1)+act("clear","처음대로",1))+`<p>도시 점수 <b>${R(t.total)}점</b>이에요. 가장 낮은 항목은 ${low[0]}(${R(low[1])}/20)이에요.</p>`; },
       r:`실제 도시 계획은 점수 하나로 정하지 않아요. 사는 사람들의 이야기를 듣고 정해요.`,
       scene:S=>{ const t=sc8(S.g); return {B:field(S.g,N,CELL,{hit:"cell",tint:i=>tcol(t.t[i])}),L:[pill("sc",0,0,100,`도시 점수 ${R(t.total)}점`,{tone:t.total>=80?"ok":"sun"})]}; }}
    ]};
})();

return [Z,D,W,H,G];
})();
